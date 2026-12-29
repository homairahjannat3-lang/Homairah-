import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ExternalLink,
  Search,
  Star,
  X,
} from 'lucide-react';
import { ProductDetailModal } from '@/src/components/ProductDetailModal';
import { ProductVisual } from '@/src/components/ProductVisual';
import { SavedDrawer } from '@/src/components/SavedDrawer';
import { HERO_IMAGE_URL } from '@/src/data/starterProducts';
import { sanitizeHttpsUrl } from '@/src/lib/firebase';
import { getCopy } from '@/src/lib/i18n';
import type {
  AffiliateNetwork,
  Language,
  Product,
  StoreSettings,
} from '@/src/types';

interface StorefrontProps {
  products: Product[];
  settings: StoreSettings;
  loading: boolean;
  savedIds: string[];
  lang: Language;
  onToggleLanguage: () => void;
  onToggleSave: (id: string) => void;
  onOutboundClick: (product: Product) => void;
  onOpenAdmin: () => void;
}

const NETWORK_TABS: Array<'All' | AffiliateNetwork> = [
  'All',
  'Amazon',
  'JVZoo',
  'AdCombo',
  'WarriorPlus',
];

const NETWORK_HIGHLIGHTS: Array<{
  network: AffiliateNetwork;
  label: string;
  desc: string;
}> = [
  {
    network: 'Amazon',
    label: 'Amazon Associates',
    desc: 'Everyday tech, workspace hardware & home essentials',
  },
  {
    network: 'JVZoo',
    label: 'JVZoo Digital',
    desc: 'Launch-priced SaaS tools & marketing suites',
  },
  {
    network: 'AdCombo',
    label: 'AdCombo Partners',
    desc: 'Global wellness, skincare & COD lifestyle offers',
  },
  {
    network: 'WarriorPlus',
    label: 'WarriorPlus Creators',
    desc: 'Playbooks, templates & independent digital guides',
  },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function Storefront({
  products,
  settings,
  loading,
  savedIds,
  lang,
  onToggleLanguage,
  onToggleSave,
  onOutboundClick,
  onOpenAdmin,
}: StorefrontProps) {
  const t = getCopy(lang);
  const [activeNetwork, setActiveNetwork] = useState<'All' | AffiliateNetwork>('All');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [disclosureOpen, setDisclosureOpen] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (activeNetwork === 'All' || p.network === activeNetwork) {
        set.add(p.category);
      }
    });
    return ['All', ...Array.from(set).sort()];
  }, [products, activeNetwork]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeNetwork !== 'All' && p.network !== activeNetwork) return false;
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.network.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort(
        (a, b) => Number(b.featured) - Number(a.featured),
      );
    }
    return sorted;
  }, [products, activeNetwork, activeCategory, searchQuery, sortBy]);

  const savedProducts = useMemo(
    () => products.filter((p) => savedIds.includes(p.id)),
    [products, savedIds],
  );

  const jumpToNetwork = (network: 'All' | AffiliateNetwork) => {
    setActiveNetwork(network);
    setActiveCategory('All');
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetFilters = () => {
    setActiveNetwork('All');
    setActiveCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const showAnnouncement = Boolean(
    settings.announcement && settings.announcement.trim() && !announcementDismissed,
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex flex-col">
      {/* Optional slim promotional strip (<= 36px) */}
      {showAnnouncement ? (
        <div className="bg-[#0F5132] text-white">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-2 text-xs">
            <p className="truncate">{settings.announcement}</p>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="shrink-0 opacity-80 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-[#FAFAFA]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            {settings.brandName}
          </a>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Affiliate networks"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#52525B]"
          >
            <button
              type="button"
              onClick={() => jumpToNetwork('All')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
                activeNetwork === 'All'
                  ? 'text-[#111827] underline underline-offset-8 decoration-[#0F5132]'
                  : ''
              }`}
            >
              {t.navAll}
            </button>
            <button
              type="button"
              onClick={() => jumpToNetwork('Amazon')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
                activeNetwork === 'Amazon'
                  ? 'text-[#111827] underline underline-offset-8 decoration-[#0F5132]'
                  : ''
              }`}
            >
              {t.navAmazon}
            </button>
            <button
              type="button"
              onClick={() => jumpToNetwork('JVZoo')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
                activeNetwork === 'JVZoo'
                  ? 'text-[#111827] underline underline-offset-8 decoration-[#0F5132]'
                  : ''
              }`}
            >
              {t.navJvzoo}
            </button>
            <button
              type="button"
              onClick={() => jumpToNetwork('AdCombo')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
                activeNetwork === 'AdCombo'
                  ? 'text-[#111827] underline underline-offset-8 decoration-[#0F5132]'
                  : ''
              }`}
            >
              {t.navAdcombo}
            </button>
            <button
              type="button"
              onClick={() => jumpToNetwork('WarriorPlus')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
                activeNetwork === 'WarriorPlus'
                  ? 'text-[#111827] underline underline-offset-8 decoration-[#0F5132]'
                  : ''
              }`}
            >
              {t.navWarriorplus}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setSavedOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2 text-xs font-medium text-white hover:bg-[#0F5132] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>
              {t.saved} ({savedIds.length})
            </span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Section 1: Asymmetric Split Storefront Hero */}
        <section className="border-b border-[#E4E4E7] bg-white">
          <div className="mx-auto max-w-[1200px] px-6 py-10 lg:py-16">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-5">
                <p className="text-xs font-medium text-[#52525B] mb-4">
                  {t.partnerNetworks} Amazon · JVZoo · AdCombo · WarriorPlus
                </p>
                <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.5rem)] leading-[1.08] tracking-tight text-[#111827] max-w-xl">
                  {settings.heroTitle}
                </h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-[#52525B]">
                  {settings.heroSubtitle}
                </p>
                <div className="mt-8 flex items-center gap-5">
                  <a
                    href="#collection"
                    onClick={(e) => {
                      e.preventDefault();
                      document
                        .getElementById('collection')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F5132] px-6 py-3 text-sm font-medium text-white hover:bg-[#0A3C24] transition-colors whitespace-nowrap"
                  >
                    <span>{t.exploreCollection}</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#standards"
                    className="text-sm font-medium text-[#52525B] hover:text-[#111827] underline underline-offset-4 whitespace-nowrap"
                  >
                    {t.footerDisclosure}
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="h-full min-h-[280px] lg:min-h-[420px] w-full overflow-hidden rounded-xl bg-[#F4F4F5]">
                  <img
                    src={HERO_IMAGE_URL}
                    alt="Minimalist curated workspace with wireless headphones, laptop, and architectural desk lamp"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column Partner Network Strip directly below hero split */}
            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#E4E4E7] sm:grid-cols-2 lg:grid-cols-4">
              {NETWORK_HIGHLIGHTS.map((item) => {
                const count = products.filter(
                  (p) => p.network === item.network,
                ).length;
                const isSelected = activeNetwork === item.network;
                return (
                  <button
                    key={item.network}
                    type="button"
                    onClick={() => jumpToNetwork(item.network)}
                    className={`flex flex-col items-start justify-between p-5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#ECFDF3]'
                        : 'bg-white hover:bg-[#FAFAFA]'
                    }`}
                  >
                    <div className="flex w-full items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#111827]">
                        {item.label}
                      </span>
                      <span className="text-xs text-[#71717A] tabular-nums">
                        {count}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Featured Affiliate Collection Grid */}
        <section id="collection" className="mx-auto max-w-[1200px] px-6 py-14 lg:py-20">
          <div className="flex flex-col gap-6 border-b border-[#E4E4E7] pb-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Interactive segmented filter tabs */}
              <div
                className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F4F5] p-1"
                role="tablist"
                aria-label="Filter by affiliate network"
              >
                {NETWORK_TABS.map((network) => {
                  const selected = activeNetwork === network;
                  return (
                    <button
                      key={network}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveNetwork(network);
                        setActiveCategory('All');
                      }}
                      className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-white text-[#111827] shadow-sm'
                          : 'text-[#52525B] hover:text-[#111827]'
                      }`}
                    >
                      {network === 'All' ? t.navAll : network}
                    </button>
                  );
                })}
              </div>

              {/* Search, Category & Sort controls */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="h-10 w-full sm:w-56 rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#71717A] focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by category"
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#111827] focus:border-[#0F5132] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? t.allCategories : cat}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#111827] focus:border-[#0F5132] focus:outline-none"
                >
                  <option value="featured">{t.sortFeatured}</option>
                  <option value="price-asc">{t.sortPriceLow}</option>
                  <option value="price-desc">{t.sortPriceHigh}</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="aspect-[4/3] rounded-lg bg-[#E4E4E7]" />
                  <div className="h-3 w-24 rounded bg-[#E4E4E7]" />
                  <div className="h-5 w-3/4 rounded bg-[#E4E4E7]" />
                  <div className="h-4 w-20 rounded bg-[#E4E4E7]" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-12 flex flex-col items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-6 py-20 text-center">
              <p className="font-display text-xl text-[#111827]">
                {t.noResultsTitle}
              </p>
              <p className="mt-2 max-w-sm text-sm text-[#52525B]">
                {t.noResultsDesc}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-lg bg-[#111827] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0F5132] transition-colors"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const isSaved = savedIds.includes(product.id);
                const safeHref = sanitizeHttpsUrl(product.affiliateUrl) ?? '#';
                const hasDiscount =
                  typeof product.originalPrice === 'number' &&
                  product.originalPrice > product.price;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="block w-full overflow-hidden rounded-lg border border-[#E4E4E7] bg-white text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
                      >
                        <ProductVisual
                          imageUrl={product.imageUrl}
                          title={product.title}
                          network={product.network}
                          category={product.category}
                          aspectClass="aspect-[4/3]"
                        />
                      </button>

                      {/* Clean unboxed metadata — zero pill badges */}
                      <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#71717A]">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="font-medium text-[#3F3F46]">
                            {product.network}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{product.category}</span>
                          {product.badgeText ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0F5132] font-medium shrink-0">
                                {product.badgeText}
                              </span>
                            </>
                          ) : null}
                        </div>
                        {typeof product.rating === 'number' ? (
                          <span className="flex shrink-0 items-center gap-1 tabular-nums text-[#52525B]">
                            <Star className="h-3 w-3 fill-[#111827] text-[#111827]" />
                            {product.rating.toFixed(1)}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#111827]">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="text-left hover:text-[#0F5132] transition-colors line-clamp-2"
                        >
                          {product.title}
                        </button>
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E4E4E7] pt-3.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[15px] font-semibold text-[#111827] tabular-nums">
                          {product.currency}
                          {product.price.toFixed(2)}
                        </span>
                        {hasDiscount ? (
                          <span className="text-xs text-[#71717A] line-through tabular-nums">
                            {product.currency}
                            {product.originalPrice!.toFixed(2)}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleSave(product.id)}
                          aria-label={isSaved ? t.savedItem : t.saveItem}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                            isSaved
                              ? 'border-[#0F5132] bg-[#ECFDF3] text-[#0F5132]'
                              : 'border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#111827]'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                          />
                        </button>
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          onClick={() => onOutboundClick(product)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F5132] px-3.5 text-xs font-medium text-white hover:bg-[#0A3C24] transition-colors whitespace-nowrap"
                        >
                          <span>{t.viewDetails === 'বিস্তারিত' ? 'অফার' : 'Get Offer'}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Selection Standards & Affiliate Disclosure */}
        <section
          id="standards"
          className="border-t border-[#E4E4E7] bg-white py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-3xl leading-tight text-[#111827]">
                {t.standardsTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#52525B] max-w-prose">
                {t.standardsBody}
              </p>
              <p className="pt-2 text-xs leading-relaxed text-[#71717A]">
                {settings.disclosureText}
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
              {t.standardsPoints.map((point) => (
                <div
                  key={point.title}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <h3 className="sm:col-span-5 text-sm font-semibold text-[#111827]">
                    {point.title}
                  </h3>
                  <p className="sm:col-span-7 text-sm leading-relaxed text-[#52525B]">
                    {point.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-[#111827]">
              {settings.brandName}
            </p>
            <p className="text-xs text-[#71717A]">
              © {new Date().getFullYear()} {settings.brandName}. Curated affiliate storefront.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#52525B]">
            <button
              type="button"
              onClick={() => setDisclosureOpen(true)}
              className="hover:text-[#111827] transition-colors whitespace-nowrap"
            >
              {t.footerDisclosure}
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="font-medium hover:text-[#111827] transition-colors whitespace-nowrap"
            >
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#71717A] hover:text-[#111827] transition-colors whitespace-nowrap"
            >
              {t.footerAdmin}
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        lang={lang}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleSave={onToggleSave}
        onOutboundClick={onOutboundClick}
      />

      <SavedDrawer
        open={savedOpen}
        lang={lang}
        items={savedProducts}
        onClose={() => setSavedOpen(false)}
        onRemove={onToggleSave}
        onSelectProduct={setSelectedProduct}
        onOutboundClick={onOutboundClick}
      />

      {disclosureOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Affiliate disclosure"
          onClick={() => setDisclosureOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white p-6 sm:p-8 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#111827]">
                {t.footerDisclosure}
              </h2>
              <button
                type="button"
                onClick={() => setDisclosureOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5]"
                aria-label="Close disclosure"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[#52525B]">
              {settings.disclosureText}
            </p>
            {settings.contactEmail ? (
              <p className="text-xs text-[#71717A]">
                Contact: {settings.contactEmail}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
