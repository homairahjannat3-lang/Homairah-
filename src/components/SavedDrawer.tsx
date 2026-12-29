import { useEffect } from 'react';
import { ExternalLink, Trash2, X } from 'lucide-react';
import { ProductVisual } from '@/src/components/ProductVisual';
import { sanitizeHttpsUrl } from '@/src/lib/firebase';
import { getCopy } from '@/src/lib/i18n';
import type { Language, Product } from '@/src/types';

interface SavedDrawerProps {
  open: boolean;
  lang: Language;
  items: Product[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onOutboundClick: (product: Product) => void;
}

export function SavedDrawer({
  open,
  lang,
  items,
  onClose,
  onRemove,
  onSelectProduct,
  onOutboundClick,
}: SavedDrawerProps) {
  const t = getCopy(lang);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label={t.savedDrawerTitle}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-6 py-4">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-lg text-[#111827]">
              {t.savedDrawerTitle}
            </h2>
            <span className="text-xs text-[#71717A] tabular-nums">
              {items.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved list"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111827] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-16">
              <p className="max-w-xs text-sm leading-relaxed text-[#52525B]">
                {t.savedEmpty}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E4E7]">
              {items.map((item) => {
                const safeHref = sanitizeHttpsUrl(item.affiliateUrl) ?? '#';
                return (
                  <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(item);
                      }}
                      className="w-24 shrink-0 overflow-hidden rounded-lg bg-[#F4F4F5]"
                    >
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        title={item.title}
                        network={item.network}
                        category={item.category}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-[#71717A]">
                          <span>{item.network}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.category}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(item);
                          }}
                          className="mt-0.5 text-left text-sm font-semibold text-[#111827] hover:text-[#0F5132] line-clamp-2 transition-colors"
                        >
                          {item.title}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#111827] tabular-nums">
                          {item.currency}
                          {item.price.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-3">
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            onClick={() => onOutboundClick(item)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap"
                          >
                            {t.openOffer}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`${t.remove} ${item.title}`}
                            className="text-[#71717A] hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
