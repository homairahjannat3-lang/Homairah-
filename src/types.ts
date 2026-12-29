export type AffiliateNetwork = 'Amazon' | 'JVZoo' | 'AdCombo' | 'WarriorPlus' | 'Other';

export type CurrencySymbol = '$' | '৳' | '€' | '£';

export type Language = 'en' | 'bn';

export interface Product {
  id: string;
  title: string;
  network: AffiliateNetwork;
  category: string;
  price: number;
  originalPrice?: number;
  currency: CurrencySymbol;
  affiliateUrl: string;
  imageUrl?: string;
  summary: string;
  highlights: string[];
  rating?: number;
  badgeText?: string;
  featured: boolean;
  active: boolean;
  ownerEmail: string;
  isStarterDemo?: boolean;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface ProductFormInput {
  title: string;
  network: AffiliateNetwork;
  category: string;
  price: string;
  originalPrice: string;
  currency: CurrencySymbol;
  affiliateUrl: string;
  imageUrl: string;
  summary: string;
  highlightsText: string;
  rating: string;
  badgeText: string;
  featured: boolean;
  active: boolean;
}

export interface StoreSettings {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement?: string;
  disclosureText: string;
  contactEmail?: string;
  updatedAt?: string | number;
}

export interface ClickEvent {
  id: string;
  productId: string;
  productTitle: string;
  network: AffiliateNetwork;
  createdAt: number;
}

export const AFFILIATE_NETWORKS: AffiliateNetwork[] = [
  'Amazon',
  'JVZoo',
  'AdCombo',
  'WarriorPlus',
  'Other',
];

export const CURRENCY_OPTIONS: CurrencySymbol[] = ['$', '৳', '€', '£'];

export const ADMIN_EMAIL = 'homairahjannat3@gmail.com';
