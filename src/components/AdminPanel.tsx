import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdminProductForm } from '@/src/components/AdminProductForm';
import { ProductVisual } from '@/src/components/ProductVisual';
import { FIRESTORE_RULES_SNIPPET } from '@/src/data/starterProducts';
import {
  auth,
  googleProvider,
  isVerifiedAdminUser,
  sanitizeHttpsUrl,
} from '@/src/lib/firebase';
import { getCopy } from '@/src/lib/i18n';
import {
  createProductInFirestore,
  deleteProductInFirestore,
  fetchAdminProducts,
  fetchClickEvents,
  saveStoreSettings,
  seedStarterProductsToFirestore,
  toggleProductActive,
  updateProductInFirestore,
} from '@/src/lib/storeService';
import {
  ADMIN_EMAIL,
  AFFILIATE_NETWORKS,
  type AffiliateNetwork,
  type ClickEvent,
  type Language,
  type Product,
  type StoreSettings,
} from '@/src/types';

type AdminTab = 'products' | 'analytics' | 'settings' | 'setup';

interface AdminPanelProps {
  lang: Language;
  initialSettings: StoreSettings;
  onToggleLanguage: () => void;
  onBackToStore: () => void;
  onDataChanged: () => void;
}

export function AdminPanel({
  lang,
  initialSettings,
  onToggleLanguage,
  onBackToStore,
  onDataChanged,
}: AdminPanelProps) {
  const t = getCopy(lang);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [deniedEmail, setDeniedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [clicks, setClicks] = useState<ClickEvent[]>([]);
  const [clicksSource, setClicksSource] = useState<'firestore' | 'local'>('local');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [networkFilter, setNetworkFilter] = useState<'All' | AffiliateNetwork>('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [settingsForm, setSettingsForm] = useState<StoreSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  useEffect(() => {
    setSettingsForm(initialSettings);
  }, [initialSettings]);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [prodRes, clickRes] = await Promise.all([
        fetchAdminProducts(),
        fetchClickEvents(),
      ]);
      setProducts(prodRes.products);
      setClicks(clickRes.events);
      setClicksSource(clickRes.source);
    } catch (error) {
      setDataError(
        error instanceof Error
          ? error.message
          : 'Could not read Firestore data. Confirm Firestore is created and rules are published.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      if (!isVerifiedAdminUser(currentUser)) {
        const attempted = currentUser.email ?? 'Unknown account';
        setDeniedEmail(attempted);
        setUser(null);
        setProducts([]);
        setClicks([]);
        setAuthReady(true);
        try {
          await signOut(auth);
        } catch {
          // Ignore signOut errors
        }
        return;
      }

      setDeniedEmail(null);
      setAuthError(null);
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user && isVerifiedAdminUser(user)) {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setDeniedEmail(null);
    setSigningIn(true);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (!isVerifiedAdminUser(res.user)) {
        const attempted = res.user.email ?? 'Unknown account';
        setDeniedEmail(attempted);
        await signOut(auth);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError(null);
      } else if (msg.includes('unauthorized-domain')) {
        setAuthError(
          'This domain is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.',
        );
      } else if (msg.includes('operation-not-allowed')) {
        setAuthError(
          'Google Sign-In is disabled. Enable it in Firebase Console → Authentication → Sign-in method → Google.',
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUser(null);
    setProducts([]);
    setClicks([]);
  };

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleSaveProduct = async (
    payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    editingId: string | null,
  ) => {
    setSavingProduct(true);
    try {
      if (editingId) {
        await updateProductInFirestore(editingId, payload);
        showTempNotice('Product updated in Firestore.');
      } else {
        await createProductInFirestore(payload);
        showTempNotice('New affiliate product published.');
      }
      setFormOpen(false);
      setEditingProduct(null);
      await loadAdminData();
      onDataChanged();
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    setDataError(null);
    try {
      await toggleProductActive(product.id, !product.active);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, active: !p.active } : p,
        ),
      );
      onDataChanged();
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : 'Failed to update status.',
      );
    }
  };

  const handleDelete = async (id: string) => {
    setDataError(null);
    try {
      await deleteProductInFirestore(id);
      setConfirmDeleteId(null);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showTempNotice('Product deleted.');
      onDataChanged();
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : 'Failed to delete product.',
      );
    }
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    setDataError(null);
    try {
      const count = await seedStarterProductsToFirestore();
      showTempNotice(`Uploaded ${count} starter items to Firestore.`);
      await loadAdminData();
      onDataChanged();
    } catch (error) {
      setDataError(
        error instanceof Error
          ? error.message
          : 'Upload failed. Ensure firestore.rules is published in Firebase Console.',
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setDataError(null);
    try {
      await saveStoreSettings(settingsForm);
      showTempNotice('Storefront settings saved.');
      onDataChanged();
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : 'Failed to save settings.',
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
      setCopiedRules(true);
      window.setTimeout(() => setCopiedRules(false), 2500);
    } catch {
      setDataError('Could not copy automatically. Select the text manually.');
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (networkFilter !== 'All' && p.network !== networkFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.network.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, networkFilter]);

  const clicksByProduct = useMemo(() => {
    const map = new Map<string, number>();
    clicks.forEach((c) => {
      map.set(c.productId, (map.get(c.productId) ?? 0) + 1);
    });
    return map;
  }, [clicks]);

  const clicksByNetwork = useMemo(() => {
    const map = new Map<AffiliateNetwork, number>();
    AFFILIATE_NETWORKS.forEach((n) => map.set(n, 0));
    clicks.forEach((c) => {
      map.set(c.network, (map.get(c.network) ?? 0) + 1);
    });
    return Array.from(map.entries());
  }, [clicks]);

  // 1. Auth Loading Gate
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-6">
        <p className="text-sm text-[#52525B]">Checking authentication...</p>
      </div>
    );
  }

  // 2. Unauthorized / Signed-out Gate — renders ZERO admin controls or data
  if (!user || !isVerifiedAdminUser(user)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-6 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#111827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.backToStore}
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="text-xs font-medium text-[#52525B] hover:text-[#111827]"
            >
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#0F5132]">
              {deniedEmail ? (
                <ShieldAlert className="h-5 w-5 text-red-700" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
            </div>
            <h1 className="font-display text-2xl text-[#111827]">
              {deniedEmail ? t.accessDeniedTitle : t.adminTitle}
            </h1>
            <p className="text-sm leading-relaxed text-[#52525B]">
              {deniedEmail ? t.accessDeniedDesc : t.adminPrivateNote}
            </p>
            <p className="font-mono text-xs font-medium text-[#111827]">
              {ADMIN_EMAIL}
            </p>
          </div>

          {deniedEmail ? (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              Rejected account: <span className="font-medium">{deniedEmail}</span>
            </div>
          ) : null}

          {authError ? (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              {authError}
            </div>
          ) : null}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="mt-7 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-5 text-sm font-medium text-white hover:bg-[#0A3C24] disabled:opacity-60 transition-colors"
          >
            <span>{signingIn ? 'Opening Google...' : t.signInWithGoogle}</span>
          </button>

          <p className="mt-5 text-xs leading-relaxed text-[#71717A]">
            Security is enforced both here and inside Firebase Firestore rules
            for project <span className="font-mono">homairah-d8341</span>.
          </p>
        </div>
      </div>
    );
  }

  // 3. Verified Admin Studio (only reachable by homairahjannat3@gmail.com)
  const activeCount = products.filter((p) => p.active).length;
  const featuredCount = products.filter((p) => p.featured).length;
  const usedNetworksCount = new Set(products.map((p) => p.network)).size;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52525B] hover:text-[#111827] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.backToStore}</span>
            </button>
            <span className="text-[#E4E4E7]" aria-hidden="true">|</span>
            <h1 className="font-display text-lg font-semibold text-[#111827] truncate">
              {t.adminTitle}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-[#52525B]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="text-xs font-medium text-[#52525B] hover:text-[#111827] whitespace-nowrap"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] px-3 py-2 text-xs font-medium text-[#111827] hover:bg-[#F4F4F5] whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-8 space-y-8">
        {/* Clean KPI Row */}
        <section className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#E4E4E7] lg:grid-cols-4">
          <div className="bg-white p-5">
            <p className="text-xs text-[#71717A]">Published / Total</p>
            <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
              {activeCount} / {products.length}
            </p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs text-[#71717A]">Outbound Clicks</p>
            <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
              {clicks.length}
            </p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs text-[#71717A]">Active Networks</p>
            <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
              {usedNetworksCount}
            </p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs text-[#71717A]">Featured Items</p>
            <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
              {featuredCount}
            </p>
          </div>
        </section>

        {/* Notices / Errors */}
        {notice ? (
          <div className="rounded-lg border border-[#0F5132]/20 bg-[#ECFDF3] px-4 py-3 text-sm text-[#0F5132]">
            {notice}
          </div>
        ) : null}

        {dataError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-900">
            <p className="font-semibold mb-1">Firestore Notice</p>
            <p className="break-words">{dataError}</p>
            <button
              type="button"
              onClick={() => setTab('setup')}
              className="mt-2 font-medium underline"
            >
              Open Rules &amp; GitHub Setup
            </button>
          </div>
        ) : null}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F4F5] p-1">
            {(
              [
                ['products', t.tabProducts],
                ['analytics', t.tabAnalytics],
                ['settings', t.tabSettings],
                ['setup', t.tabSetup],
              ] as Array<[AdminTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === key
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#52525B] hover:text-[#111827]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'products' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {products.length === 0 ? (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedStarter}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#F4F4F5] disabled:opacity-60 whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{seeding ? 'Uploading...' : t.seedStarter}</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C24] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.addProduct}</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Tab 1: Products Manager */}
        {tab === 'products' ? (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter inventory..."
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>
              <select
                value={networkFilter}
                onChange={(e) =>
                  setNetworkFilter(e.target.value as 'All' | AffiliateNetwork)
                }
                className="h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm focus:border-[#0F5132] focus:outline-none"
              >
                <option value="All">All Networks</option>
                {AFFILIATE_NETWORKS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            {loadingData ? (
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-12 text-center text-sm text-[#52525B]">
                Loading products from Firestore...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-12 text-center space-y-4">
                <p className="font-display text-lg text-[#111827]">
                  No products saved in Firestore yet
                </p>
                <p className="mx-auto max-w-md text-sm text-[#52525B]">
                  Add your first Amazon, JVZoo, AdCombo, or WarriorPlus offer, or
                  upload the 6 starter items to begin immediately.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedStarter}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#F4F4F5]"
                  >
                    <Upload className="h-4 w-4" />
                    {seeding ? 'Uploading...' : t.seedStarter}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setFormOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C24]"
                  >
                    <Plus className="h-4 w-4" />
                    {t.addProduct}
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-medium text-[#52525B]">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Network</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-4 py-3 text-right">Clicks</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7]">
                    {filteredProducts.map((item) => {
                      const safeHref = sanitizeHttpsUrl(item.affiliateUrl) ?? '#';
                      const itemClicks = clicksByProduct.get(item.id) ?? 0;
                      const confirming = confirmDeleteId === item.id;

                      return (
                        <tr key={item.id} className="hover:bg-[#FAFAFA]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-16 shrink-0 overflow-hidden rounded-md border border-[#E4E4E7]">
                                <ProductVisual
                                  imageUrl={item.imageUrl}
                                  title={item.title}
                                  network={item.network}
                                  category={item.category}
                                  aspectClass="aspect-[4/3]"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-[#111827] truncate max-w-[260px]">
                                  {item.title}
                                </p>
                                <p className="text-xs text-[#71717A] truncate">
                                  {item.category}
                                  {item.featured ? ' · Featured' : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#3F3F46]">
                            {item.network}
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-[#111827] tabular-nums">
                            {item.currency}
                            {item.price.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-right text-[#52525B] tabular-nums">
                            {itemClicks}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-xs font-medium ${
                                item.active
                                  ? 'text-[#0F5132]'
                                  : 'text-[#71717A]'
                              }`}
                            >
                              {item.active ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <a
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer sponsored"
                                aria-label="Open affiliate link"
                                className="flex h-8 w-8 items-center justify-center rounded-md text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111827]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(item)}
                                aria-label={
                                  item.active ? 'Hide product' : 'Publish product'
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-md text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111827]"
                              >
                                {item.active ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(item);
                                  setFormOpen(true);
                                }}
                                aria-label="Edit product"
                                className="flex h-8 w-8 items-center justify-center rounded-md text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111827]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              {confirming ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(item.id)}
                                    className="rounded-md bg-red-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="rounded-md border border-[#E4E4E7] px-2 py-1 text-xs text-[#52525B]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label="Delete product"
                                  className="flex h-8 w-8 items-center justify-center rounded-md text-[#52525B] hover:bg-red-50 hover:text-red-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : null}

        {/* Tab 2: Click Analytics */}
        {tab === 'analytics' ? (
          <section className="space-y-6">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#E4E4E7] sm:grid-cols-5">
              {clicksByNetwork.map(([network, count]) => (
                <div key={network} className="bg-white p-4">
                  <p className="text-xs text-[#71717A]">{network}</p>
                  <p className="mt-1 text-xl font-semibold text-[#111827] tabular-nums">
                    {count}
                  </p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3">
                <h2 className="text-sm font-semibold text-[#111827]">
                  Recent Outbound Clicks
                </h2>
                <span className="text-xs text-[#71717A]">
                  Source: {clicksSource === 'firestore' ? 'Firestore' : 'Browser preview'}
                </span>
              </div>
              {clicks.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-[#52525B]">
                  No outbound affiliate clicks recorded yet.
                </p>
              ) : (
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-medium text-[#52525B]">
                    <tr>
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Network</th>
                      <th className="px-5 py-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7]">
                    {clicks.slice(0, 50).map((clk) => (
                      <tr key={clk.id}>
                        <td className="px-5 py-3 font-medium text-[#111827]">
                          {clk.productTitle}
                        </td>
                        <td className="px-5 py-3 text-[#52525B]">
                          {clk.network}
                        </td>
                        <td className="px-5 py-3 text-right text-xs text-[#71717A] tabular-nums">
                          {new Date(clk.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        ) : null}

        {/* Tab 3: Storefront Settings */}
        {tab === 'settings' ? (
          <section className="max-w-2xl rounded-xl border border-[#E4E4E7] bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl text-[#111827]">
              Storefront Branding &amp; Disclosure
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Updates save to <span className="font-mono">settings/storefront</span> in Firestore.
            </p>
            <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Brand Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={settingsForm.brandName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brandName: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Hero Headline
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={settingsForm.heroTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroTitle: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Hero Subtitle
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={360}
                  value={settingsForm.heroSubtitle}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      heroSubtitle: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#E4E4E7] p-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Top Announcement Banner (optional)
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={settingsForm.announcement ?? ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      announcement: e.target.value,
                    })
                  }
                  placeholder="Leave blank to hide"
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Affiliate Disclosure Text
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={600}
                  value={settingsForm.disclosureText}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      disclosureText: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#E4E4E7] p-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Contact Email
                </label>
                <input
                  type="email"
                  maxLength={120}
                  value={settingsForm.contactEmail ?? ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      contactEmail: e.target.value,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-lg bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C24] disabled:opacity-60 transition-colors"
                >
                  {savingSettings ? 'Saving...' : t.saveChanges}
                </button>
              </div>
            </form>
          </section>
        ) : null}

        {/* Tab 4: Firebase Rules & GitHub Hosting */}
        {tab === 'setup' ? (
          <section className="space-y-6">
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-[#111827]">
                    Firestore Security Rules (homairah-d8341)
                  </h2>
                  <p className="mt-1 text-sm text-[#52525B]">
                    Open Firestore Database → Rules, select all existing text (Ctrl+A), replace it with this code, and click Publish.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2 text-xs font-medium text-white hover:bg-[#0F5132] transition-colors"
                >
                  {copiedRules ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied Rules
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Rules
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-96 overflow-auto rounded-lg bg-[#18181B] p-4 text-xs leading-relaxed text-[#E4E4E7]">
                {FIRESTORE_RULES_SNIPPET}
              </pre>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 space-y-3">
                <h3 className="text-sm font-semibold text-[#111827]">
                  Firebase Console Checklist
                </h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-[#52525B]">
                  <li>
                    Open <strong>Authentication → Sign-in method</strong> and
                    enable <strong>Google</strong>.
                  </li>
                  <li>
                    Under <strong>Authentication → Settings → Authorized domains</strong>,
                    add your GitHub Pages domain (e.g.{' '}
                    <span className="font-mono text-xs">username.github.io</span>).
                  </li>
                  <li>
                    Create a <strong>Firestore Database</strong> in production
                    mode inside project <span className="font-mono text-xs">homairah-d8341</span>.
                  </li>
                  <li>
                    Publish the security rules above so only{' '}
                    <span className="font-mono text-xs">{ADMIN_EMAIL}</span> can
                    edit data or view clicks.
                  </li>
                </ol>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 space-y-3">
                <h3 className="text-sm font-semibold text-[#111827]">
                  GitHub Pages Hosting Checklist
                </h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-[#52525B]">
                  <li>
                    This app uses <span className="font-mono text-xs">base: './'</span>{' '}
                    and hash routing (<span className="font-mono text-xs">#/admin</span>)
                    for zero-config GitHub Pages compatibility.
                  </li>
                  <li>
                    Push this repository to GitHub on branch{' '}
                    <span className="font-mono text-xs">main</span>.
                  </li>
                  <li>
                    In GitHub: <strong>Settings → Pages → Source</strong>, choose{' '}
                    <strong>GitHub Actions</strong>.
                  </li>
                  <li>
                    The included <span className="font-mono text-xs">.github/workflows/deploy.yml</span>{' '}
                    automatically builds and publishes your storefront.
                  </li>
                </ol>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      {formOpen ? (
        <AdminProductForm
          initialProduct={editingProduct}
          saving={savingProduct}
          onCancel={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
          onSubmit={handleSaveProduct}
        />
      ) : null}
    </div>
  );
}
