import { useEffect } from 'react';
import { Bookmark, Check, ExternalLink, Star, X } from 'lucide-react';
import { ProductVisual } from '@/src/components/ProductVisual';
import { sanitizeHttpsUrl } from '@/src/lib/firebase';
import { getCopy } from '@/src/lib/i18n';
import type { Language, Product } from '@/src/types';

interface ProductDetailModalProps {
  product: Product | null;
  lang: Language;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onOutboundClick: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  lang,
  isSaved,
  onClose,
  onToggleSave,
  onOutboundClick,
}: ProductDetailModalProps) {
  const t = getCopy(lang);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [product, onClose]);

  if (!product) return null;

  const safeHref = sanitizeHttpsUrl(product.affiliateUrl) ?? '#';
  const hasDiscount =
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.originalPrice! - product.price) / product.originalPrice!) * 100,
      )
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-white sm:rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#111827] border border-[#E4E4E7] hover:bg-[#F4F4F5] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left gallery surface */}
          <div className="md:col-span-6 bg-[#F4F4F5]">
            <div className="md:sticky md:top-0">
              <ProductVisual
                imageUrl={product.imageUrl}
                title={product.title}
                network={product.network}
                category={product.category}
                aspectClass="aspect-[4/3] md:aspect-[4/4]"
              />
            </div>
          </div>

          {/* Right contiguous purchase module */}
          <div className="md:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] pr-10">
                <span className="font-medium text-[#111827]">{product.network}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.badgeText ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#0F5132] font-medium">
                      {product.badgeText}
                    </span>
                  </>
                ) : null}
              </div>

              <h2
                id="pdp-title"
                className="font-display text-2xl sm:text-3xl leading-tight text-[#111827]"
              >
                {product.title}
              </h2>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#111827] tabular-nums">
                  {product.currency}
                  {product.price.toFixed(2)}
                </span>
                {hasDiscount ? (
                  <>
                    <span className="text-sm text-[#71717A] line-through tabular-nums">
                      {product.currency}
                      {product.originalPrice!.toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-[#0F5132] tabular-nums">
                      {discountPct}% off
                    </span>
                  </>
                ) : null}
                {typeof product.rating === 'number' ? (
                  <span className="ml-auto flex items-center gap-1 text-sm text-[#52525B] tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-[#111827] text-[#111827]" />
                    {product.rating.toFixed(1)}
                  </span>
                ) : null}
              </div>

              <div className="h-px w-full bg-[#E4E4E7]" />

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#111827]">
                  {t.editorialNote}
                </h3>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  {product.summary}
                </p>
              </div>

              {product.highlights.length > 0 ? (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-[#111827]">
                    {t.keyHighlights}
                  </h3>
                  <ul className="space-y-2">
                    {product.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#3F3F46]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="mt-8 space-y-3 pt-5 border-t border-[#E4E4E7]">
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() => onOutboundClick(product)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-5 py-3 text-sm font-medium text-white hover:bg-[#0A3C24] transition-colors whitespace-nowrap"
                >
                  <span>
                    {t.buyOn} {product.network}
                  </span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium border transition-colors whitespace-nowrap ${
                    isSaved
                      ? 'border-[#0F5132] bg-[#ECFDF3] text-[#0F5132]'
                      : 'border-[#E4E4E7] bg-white text-[#111827] hover:bg-[#F4F4F5]'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                  />
                  <span>{isSaved ? t.savedItem : t.saveItem}</span>
                </button>
              </div>
              <p className="text-xs text-[#71717A]">{t.affiliateNoticeShort}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
