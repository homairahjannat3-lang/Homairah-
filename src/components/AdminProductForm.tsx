import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { ProductVisual } from '@/src/components/ProductVisual';
import { validateProductForm } from '@/src/lib/storeService';
import {
  AFFILIATE_NETWORKS,
  CURRENCY_OPTIONS,
  type AffiliateNetwork,
  type CurrencySymbol,
  type Product,
  type ProductFormInput,
} from '@/src/types';

interface AdminProductFormProps {
  initialProduct: Product | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (
    payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    editingId: string | null,
  ) => Promise<void>;
}

const EMPTY_FORM: ProductFormInput = {
  title: '',
  network: 'Amazon',
  category: '',
  price: '',
  originalPrice: '',
  currency: '$',
  affiliateUrl: '',
  imageUrl: '',
  summary: '',
  highlightsText: '',
  rating: '4.7',
  badgeText: '',
  featured: false,
  active: true,
};

export function AdminProductForm({
  initialProduct,
  saving,
  onCancel,
  onSubmit,
}: AdminProductFormProps) {
  const [form, setForm] = useState<ProductFormInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProduct) {
      setForm({
        title: initialProduct.title,
        network: initialProduct.network,
        category: initialProduct.category,
        price: String(initialProduct.price),
        originalPrice:
          initialProduct.originalPrice !== undefined
            ? String(initialProduct.originalPrice)
            : '',
        currency: initialProduct.currency,
        affiliateUrl: initialProduct.affiliateUrl,
        imageUrl: initialProduct.imageUrl ?? '',
        summary: initialProduct.summary,
        highlightsText: initialProduct.highlights.join('\n'),
        rating:
          initialProduct.rating !== undefined ? String(initialProduct.rating) : '',
        badgeText: initialProduct.badgeText ?? '',
        featured: initialProduct.featured,
        active: initialProduct.active,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setFormError(null);
  }, [initialProduct]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const { error, payload } = validateProductForm(form);
    if (error || !payload) {
      setFormError(error ?? 'Please review the product fields.');
      return;
    }
    try {
      await onSubmit(payload, initialProduct?.id ?? null);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not save product. Check Firestore rules and connection.',
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={onCancel}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4E4E7] bg-white px-6 py-4">
          <h2
            id="product-form-title"
            className="font-display text-xl text-[#111827]"
          >
            {initialProduct ? 'Edit Affiliate Product' : 'Add Affiliate Product'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {formError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <div className="sm:col-span-8 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., QuietForm Wireless Headphones"
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                    Affiliate Network *
                  </label>
                  <select
                    value={form.network}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        network: e.target.value as AffiliateNetwork,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                  >
                    {AFFILIATE_NETWORKS.map((net) => (
                      <option key={net} value={net}>
                        {net}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="e.g., Tech, Digital Software, Wellness"
                    className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                    Currency
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        currency: e.target.value as CurrencySymbol,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm focus:border-[#0F5132] focus:outline-none"
                  >
                    {CURRENCY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                    Price *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="47.00"
                    className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm tabular-nums focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                    Original Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm({ ...form, originalPrice: e.target.value })
                    }
                    placeholder="97.00"
                    className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm tabular-nums focus:border-[#0F5132] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Live card preview */}
            <div className="sm:col-span-4 space-y-2">
              <p className="text-xs font-medium text-[#3F3F46]">Card Preview</p>
              <div className="overflow-hidden rounded-lg border border-[#E4E4E7]">
                <ProductVisual
                  imageUrl={form.imageUrl}
                  title={form.title || 'Product Preview'}
                  network={form.network}
                  category={form.category || 'Category'}
                  aspectClass="aspect-[4/3]"
                />
              </div>
              <p className="text-xs text-[#71717A]">
                Leave image URL blank to use this editorial cover style.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Affiliate Tracking URL (https://) *
            </label>
            <input
              type="url"
              required
              maxLength={1000}
              value={form.affiliateUrl}
              onChange={(e) =>
                setForm({ ...form, affiliateUrl: e.target.value })
              }
              placeholder="https://www.amazon.com/dp/... or JVZoo / AdCombo / WarriorPlus link"
              className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                Product Image URL (Optional, https://)
              </label>
              <input
                type="url"
                maxLength={1000}
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://..."
                className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                Rating (1–5)
              </label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                placeholder="4.8"
                className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm tabular-nums focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                Short Tag
              </label>
              <input
                type="text"
                maxLength={32}
                value={form.badgeText}
                onChange={(e) =>
                  setForm({ ...form, badgeText: e.target.value })
                }
                placeholder="Editor Pick"
                className="h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0F5132] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Editorial Summary *
            </label>
            <textarea
              required
              rows={3}
              maxLength={800}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Explain briefly why this product is worth buying and who it fits best."
              className="w-full rounded-lg border border-[#E4E4E7] p-3 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Key Highlights (one per line, up to 8)
            </label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) =>
                setForm({ ...form, highlightsText: e.target.value })
              }
              placeholder={'One-time launch license\n30-day money-back guarantee\nWorks on mobile and desktop'}
              className="w-full rounded-lg border border-[#E4E4E7] p-3 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="h-4 w-4 rounded border-[#E4E4E7] accent-[#0F5132]"
              />
              Featured at top
            </label>

            <label className="flex items-center gap-2 text-sm text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="h-4 w-4 rounded border-[#E4E4E7] accent-[#0F5132]"
              />
              Published on storefront
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E4E4E7] pt-5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#F4F4F5] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C24] disabled:opacity-60 transition-colors"
            >
              {saving
                ? 'Saving...'
                : initialProduct
                  ? 'Save Changes'
                  : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
