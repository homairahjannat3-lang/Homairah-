import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  DEFAULT_STORE_SETTINGS,
  STARTER_PRODUCTS,
} from '@/src/data/starterProducts';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  sanitizeHttpsUrl,
} from '@/src/lib/firebase';
import {
  ADMIN_EMAIL,
  type AffiliateNetwork,
  type ClickEvent,
  type CurrencySymbol,
  type Product,
  type ProductFormInput,
  type StoreSettings,
} from '@/src/types';

const LOCAL_CLICKS_KEY = 'homairah_select_local_clicks_v1';
const SAVED_ITEMS_KEY = 'homairah_select_saved_ids_v1';

function timestampToMs(val: unknown): number {
  if (!val) return Date.now();
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

function docToProduct(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    title: String(data.title ?? ''),
    network: (data.network as AffiliateNetwork) ?? 'Amazon',
    category: String(data.category ?? 'General'),
    price: Number(data.price ?? 0),
    originalPrice:
      data.originalPrice !== undefined && data.originalPrice !== null
        ? Number(data.originalPrice)
        : undefined,
    currency: (data.currency as CurrencySymbol) ?? '$',
    affiliateUrl: String(data.affiliateUrl ?? ''),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    summary: String(data.summary ?? ''),
    highlights: Array.isArray(data.highlights)
      ? data.highlights.map((h) => String(h)).slice(0, 8)
      : [],
    rating:
      data.rating !== undefined && data.rating !== null
        ? Number(data.rating)
        : undefined,
    badgeText: typeof data.badgeText === 'string' ? data.badgeText : '',
    featured: Boolean(data.featured),
    active: Boolean(data.active),
    ownerEmail: String(data.ownerEmail ?? ADMIN_EMAIL),
    createdAt: timestampToMs(data.createdAt),
    updatedAt: timestampToMs(data.updatedAt),
  };
}

export function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function persistSavedIds(ids: string[]): void {
  try {
    window.localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

function saveLocalClick(event: ClickEvent): void {
  try {
    const existingRaw = window.localStorage.getItem(LOCAL_CLICKS_KEY);
    const list: ClickEvent[] = existingRaw ? JSON.parse(existingRaw) : [];
    const next = [event, ...list].slice(0, 150);
    window.localStorage.setItem(LOCAL_CLICKS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

function readLocalClicks(): ClickEvent[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_CLICKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function validateProductForm(input: ProductFormInput): {
  error?: string;
  payload?: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;
} {
  const title = input.title.trim();
  if (title.length < 2 || title.length > 140) {
    return { error: 'Product title must be between 2 and 140 characters.' };
  }

  const category = input.category.trim();
  if (category.length < 2 || category.length > 60) {
    return { error: 'Category must be between 2 and 60 characters.' };
  }

  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 0 || price > 1000000) {
    return { error: 'Enter a valid price between 0 and 1,000,000.' };
  }

  let originalPrice: number | undefined;
  if (input.originalPrice.trim() !== '') {
    const parsedOrig = Number(input.originalPrice);
    if (!Number.isFinite(parsedOrig) || parsedOrig < 0 || parsedOrig > 1000000) {
      return { error: 'Original price must be a valid number.' };
    }
    originalPrice = parsedOrig;
  }

  const safeAffiliateUrl = sanitizeHttpsUrl(input.affiliateUrl);
  if (!safeAffiliateUrl || safeAffiliateUrl.length > 1000) {
    return {
      error: 'Affiliate URL must start with https:// (for security and valid tracking).',
    };
  }

  let imageUrl = '';
  if (input.imageUrl.trim() !== '') {
    const safeImg = sanitizeHttpsUrl(input.imageUrl);
    if (!safeImg || safeImg.length > 1000) {
      return {
        error: 'Image URL must be empty or start with https://',
      };
    }
    imageUrl = safeImg;
  }

  const summary = input.summary.trim();
  if (summary.length < 5 || summary.length > 800) {
    return { error: 'Summary must be between 5 and 800 characters.' };
  }

  const highlights = input.highlightsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((line) => line.slice(0, 160));

  let rating: number | undefined;
  if (input.rating.trim() !== '') {
    const parsedRating = Number(input.rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return { error: 'Rating must be between 1 and 5.' };
    }
    rating = Math.round(parsedRating * 10) / 10;
  }

  const badgeText = input.badgeText.trim().slice(0, 32);

  return {
    payload: {
      title,
      network: input.network,
      category,
      price,
      originalPrice,
      currency: input.currency,
      affiliateUrl: safeAffiliateUrl,
      imageUrl,
      summary,
      highlights,
      rating,
      badgeText,
      featured: input.featured,
      active: input.active,
      ownerEmail: auth.currentUser?.email?.toLowerCase() ?? ADMIN_EMAIL,
    },
  };
}

export async function fetchPublicProducts(): Promise<{
  products: Product[];
  source: 'firestore' | 'starter';
  warning?: string;
}> {
  try {
    const q = query(
      collection(db, 'products'),
      where('active', '==', true),
      limit(100),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { products: STARTER_PRODUCTS, source: 'starter' };
    }
    const items = snap.docs.map((d) =>
      docToProduct(d.id, d.data() as Record<string, unknown>),
    );
    items.sort((a, b) => Number(b.featured) - Number(a.featured) || (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
    return { products: items, source: 'firestore' };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      products: STARTER_PRODUCTS,
      source: 'starter',
      warning: msg,
    };
  }
}

export async function fetchAdminProducts(): Promise<{
  products: Product[];
  warning?: string;
}> {
  try {
    const q = query(collection(db, 'products'), limit(150));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) =>
      docToProduct(d.id, d.data() as Record<string, unknown>),
    );
    items.sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
    return { products: items };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
    const msg = error instanceof Error ? error.message : String(error);
    return { products: [], warning: msg };
  }
}

export async function fetchStoreSettings(): Promise<{
  settings: StoreSettings;
  fromFirestore: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'storefront'));
    if (!snap.exists()) {
      return { settings: DEFAULT_STORE_SETTINGS, fromFirestore: false };
    }
    const data = snap.data() as Record<string, unknown>;
    return {
      settings: {
        brandName: String(data.brandName ?? DEFAULT_STORE_SETTINGS.brandName),
        heroTitle: String(data.heroTitle ?? DEFAULT_STORE_SETTINGS.heroTitle),
        heroSubtitle: String(
          data.heroSubtitle ?? DEFAULT_STORE_SETTINGS.heroSubtitle,
        ),
        announcement:
          typeof data.announcement === 'string' ? data.announcement : '',
        disclosureText: String(
          data.disclosureText ?? DEFAULT_STORE_SETTINGS.disclosureText,
        ),
        contactEmail:
          typeof data.contactEmail === 'string'
            ? data.contactEmail
            : DEFAULT_STORE_SETTINGS.contactEmail,
        updatedAt: timestampToMs(data.updatedAt),
      },
      fromFirestore: true,
    };
  } catch {
    return { settings: DEFAULT_STORE_SETTINGS, fromFirestore: false };
  }
}

export async function saveStoreSettings(
  settings: StoreSettings,
): Promise<void> {
  const payload: Record<string, unknown> = {
    brandName: settings.brandName.trim().slice(0, 60),
    heroTitle: settings.heroTitle.trim().slice(0, 140),
    heroSubtitle: settings.heroSubtitle.trim().slice(0, 360),
    announcement: (settings.announcement ?? '').trim().slice(0, 160),
    disclosureText: settings.disclosureText.trim().slice(0, 600),
    contactEmail: (settings.contactEmail ?? '').trim().slice(0, 120),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'storefront'), payload, { merge: false });
  } catch (error) {
    throw handleFirestoreError(error, OperationType.WRITE, 'settings/storefront');
  }
}

function makeCleanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function createProductInFirestore(
  payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = makeCleanId('prod');
  const docData: Record<string, unknown> = {
    title: payload.title,
    network: payload.network,
    category: payload.category,
    price: payload.price,
    currency: payload.currency,
    affiliateUrl: payload.affiliateUrl,
    imageUrl: payload.imageUrl ?? '',
    summary: payload.summary,
    highlights: payload.highlights,
    badgeText: payload.badgeText ?? '',
    featured: payload.featured,
    active: payload.active,
    ownerEmail: ADMIN_EMAIL,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.originalPrice !== undefined) {
    docData.originalPrice = payload.originalPrice;
  }
  if (payload.rating !== undefined) {
    docData.rating = payload.rating;
  }

  try {
    await setDoc(doc(db, 'products', id), docData);
    return id;
  } catch (error) {
    throw handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
  }
}

export async function updateProductInFirestore(
  id: string,
  payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const updateData: Record<string, unknown> = {
    title: payload.title,
    network: payload.network,
    category: payload.category,
    price: payload.price,
    currency: payload.currency,
    affiliateUrl: payload.affiliateUrl,
    imageUrl: payload.imageUrl ?? '',
    summary: payload.summary,
    highlights: payload.highlights,
    badgeText: payload.badgeText ?? '',
    featured: payload.featured,
    active: payload.active,
    updatedAt: serverTimestamp(),
  };
  if (payload.originalPrice !== undefined) {
    updateData.originalPrice = payload.originalPrice;
  }
  if (payload.rating !== undefined) {
    updateData.rating = payload.rating;
  }

  try {
    await updateDoc(doc(db, 'products', id), updateData);
  } catch (error) {
    throw handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
  }
}

export async function toggleProductActive(
  id: string,
  active: boolean,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'products', id), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
  }
}

export async function deleteProductInFirestore(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    throw handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
  }
}

export async function seedStarterProductsToFirestore(): Promise<number> {
  try {
    const batch = writeBatch(db);
    let count = 0;
    for (const item of STARTER_PRODUCTS) {
      const ref = doc(db, 'products', item.id);
      const data: Record<string, unknown> = {
        title: item.title,
        network: item.network,
        category: item.category,
        price: item.price,
        currency: item.currency,
        affiliateUrl: item.affiliateUrl,
        imageUrl: '', // Store empty so Firestore doesn't hold bundler-specific asset paths
        summary: item.summary,
        highlights: item.highlights,
        badgeText: item.badgeText ?? '',
        featured: item.featured,
        active: item.active,
        ownerEmail: ADMIN_EMAIL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (item.originalPrice !== undefined) {
        data.originalPrice = item.originalPrice;
      }
      if (item.rating !== undefined) {
        data.rating = item.rating;
      }
      batch.set(ref, data);
      count += 1;
    }
    await batch.commit();
    return count;
  } catch (error) {
    throw handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function logAffiliateClick(product: Product): Promise<void> {
  const clickId = makeCleanId('clk');
  const localRecord: ClickEvent = {
    id: clickId,
    productId: product.id,
    productTitle: product.title.slice(0, 140),
    network: product.network,
    createdAt: Date.now(),
  };
  saveLocalClick(localRecord);

  // Skip Firestore write for local starter demo previews that haven't been seeded yet
  if (product.isStarterDemo) return;

  try {
    await setDoc(doc(db, 'clicks', clickId), {
      productId: product.id,
      productTitle: product.title.slice(0, 140),
      network: product.network,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking: never prevent a shopper from opening the merchant link
  }
}

export async function fetchClickEvents(): Promise<{
  events: ClickEvent[];
  source: 'firestore' | 'local';
}> {
  try {
    const q = query(
      collection(db, 'clicks'),
      orderBy('createdAt', 'desc'),
      limit(120),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { events: readLocalClicks(), source: 'local' };
    }
    const events = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        productId: String(data.productId ?? ''),
        productTitle: String(data.productTitle ?? 'Product'),
        network: (data.network as AffiliateNetwork) ?? 'Other',
        createdAt: timestampToMs(data.createdAt),
      };
    });
    return { events, source: 'firestore' };
  } catch {
    return { events: readLocalClicks(), source: 'local' };
  }
}
