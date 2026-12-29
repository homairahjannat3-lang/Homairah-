import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AdminPanel } from '@/src/components/AdminPanel';
import { Storefront } from '@/src/components/Storefront';
import { DEFAULT_STORE_SETTINGS } from '@/src/data/starterProducts';
import { testFirestoreConnection } from '@/src/lib/firebase';
import {
  fetchPublicProducts,
  fetchStoreSettings,
  loadSavedIds,
  logAffiliateClick,
  persistSavedIds,
} from '@/src/lib/storeService';
import type { Language, Product, StoreSettings } from '@/src/types';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Unhandled UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-6 text-center">
          <h1 className="font-display text-2xl text-[#111827]">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-sm text-sm text-[#52525B]">
            Please refresh the page to restore the storefront.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function isAdminHash(hash: string): boolean {
  const clean = hash.replace(/^#/, '').replace(/\/+$/, '');
  return clean === '/admin' || clean === 'admin';
}

export default function App() {
  const [route, setRoute] = useState<'store' | 'admin'>(() =>
    typeof window !== 'undefined' && isAdminHash(window.location.hash)
      ? 'admin'
      : 'store',
  );
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('homairah_lang');
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    typeof window !== 'undefined' ? loadSavedIds() : [],
  );

  const loadStorefront = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, settingsRes] = await Promise.all([
        fetchPublicProducts(),
        fetchStoreSettings(),
      ]);
      setProducts(prodRes.products);
      setSettings(settingsRes.settings);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    testFirestoreConnection().catch(() => {});
    loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(isAdminHash(window.location.hash) ? 'admin' : 'store');
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleToggleLanguage = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'bn' : 'en';
      try {
        window.localStorage.setItem('homairah_lang', next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      persistSavedIds(next);
      return next;
    });
  };

  const handleOutboundClick = (product: Product) => {
    logAffiliateClick(product).catch(() => {});
  };

  const openAdmin = () => {
    window.location.hash = '#/admin';
    setRoute('admin');
  };

  const backToStore = () => {
    window.location.hash = '#/';
    setRoute('store');
  };

  return (
    <ErrorBoundary>
      {route === 'admin' ? (
        <AdminPanel
          lang={lang}
          initialSettings={settings}
          onToggleLanguage={handleToggleLanguage}
          onBackToStore={backToStore}
          onDataChanged={loadStorefront}
        />
      ) : (
        <Storefront
          products={products}
          settings={settings}
          loading={loading}
          savedIds={savedIds}
          lang={lang}
          onToggleLanguage={handleToggleLanguage}
          onToggleSave={handleToggleSave}
          onOutboundClick={handleOutboundClick}
          onOpenAdmin={openAdmin}
        />
      )}
    </ErrorBoundary>
  );
}
