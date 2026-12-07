'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { cartKey, useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatLKR } from '@/lib/money';
import { getCompareAtPrice, getDiscountPercent } from '@/lib/catalog-meta';
import { cn } from '@/lib/utils';

export type QuickViewOption = {
  id: string;
  name: string;
  type: string;
  values: string | null;
  required: boolean;
};

export type QuickViewProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  shortDescription: string | null;
  description?: string | null;
  isNewArrival: boolean;
  stock: number;
  images: { url: string; alt: string | null }[];
  category?: { name: string; slug: string } | null;
  options?: QuickViewOption[];
};

type QuickViewContextValue = {
  openQuickView: (product: QuickViewProduct) => void;
  closeQuickView: () => void;
};

const QuickViewContext = createContext<QuickViewContextValue | null>(null);

export function QuickViewProvider({ children }: { children: React.ReactNode }) {
  const [product, setProduct] = useState<QuickViewProduct | null>(null);

  const openQuickView = useCallback((item: QuickViewProduct) => {
    setProduct(item);
  }, []);

  const closeQuickView = useCallback(() => {
    setProduct(null);
  }, []);

  useEffect(() => {
    if (!product) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setProduct(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product]);

  const value = useMemo(() => ({ openQuickView, closeQuickView }), [openQuickView, closeQuickView]);

  return (
    <QuickViewContext.Provider value={value}>
      {children}
      {product && <QuickViewModal product={product} onClose={closeQuickView} />}
    </QuickViewContext.Provider>
  );
}

export function useQuickView() {
  const context = useContext(QuickViewContext);
  if (!context) throw new Error('useQuickView must be used inside QuickViewProvider');
  return context;
}

function QuickViewModal({ product, onClose }: { product: QuickViewProduct; onClose: () => void }) {
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { toast } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const options = product.options || [];
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const option of options) {
      initial[option.name] =
        option.type === 'select' && option.values ? option.values.split(',')[0].trim() : '';
    }
    return initial;
  });

  const soldOut = product.stock <= 0;
  const max = Math.max(1, Math.min(product.stock, 50));
  const saved = hasItem(product.id);
  const compareAt = getCompareAtPrice(product.slug, product.price);
  const discountPct = getDiscountPercent(product.slug, product.price);
  const currentImage = product.images[activeImage] || product.images[0];

  function handleAddToBag() {
    setError('');
    const chosen = options
      .map((option) => ({ name: option.name, value: (values[option.name] || '').trim() }))
      .filter((option) => option.value.length > 0);

    for (const option of options) {
      if (option.required && !values[option.name]?.trim()) {
        setError(`Please complete “${option.name}”.`);
        return;
      }
    }

    addItem({
      key: cartKey(product.id, chosen),
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.url || '',
      price: product.price,
      quantity,
      options: chosen,
    });
    toast(`${product.name} added to your bag.`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-label={`Quick view ${product.name}`}>
      <button
        type="button"
        aria-label="Close quick view"
        onClick={onClose}
        className="absolute inset-0 bg-chocolate/45 backdrop-blur-sm animate-fade-in"
      />
      <div className="relative z-10 grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-white/75 bg-ivory/90 shadow-lift backdrop-blur-2xl animate-scale-in md:grid-cols-[0.96fr_1.04fr]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 text-ink shadow-glass-sm backdrop-blur transition hover:border-ink hover:bg-ink hover:text-cream"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col bg-blush/50 p-4 sm:p-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-blush">
            {currentImage ? (
              <Image
                src={currentImage.url}
                alt={currentImage.alt || product.name}
                fill
                sizes="(max-width: 768px) 90vw, 420px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs uppercase tracking-label text-muted">
                Image coming soon
              </div>
            )}
            {discountPct && !soldOut && (
              <span className="absolute left-3.5 top-3.5 rounded-full bg-rose-ink px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-soft">
                Save {discountPct}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {product.images.map((imgItem, idx) => (
                <button
                  key={`${imgItem.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={cn(
                    'relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition',
                    activeImage === idx ? 'border-gold shadow-gold' : 'border-transparent opacity-70 hover:opacity-100',
                  )}
                >
                  <Image src={imgItem.url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex max-h-[82vh] flex-col overflow-y-auto p-6 sm:p-8">
          {product.category && <p className="eyebrow mb-2.5">{product.category.name}</p>}
          <h2 className="font-serif text-3xl leading-tight text-ink sm:text-[34px]">{product.name}</h2>

          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-xl font-semibold tabular-nums text-ink">{formatLKR(product.price)}</span>
            {compareAt && (
              <span className="text-sm tabular-nums text-muted line-through">{formatLKR(compareAt)}</span>
            )}
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                <Check className="h-3.5 w-3.5" /> Ready in studio
              </span>
            ) : (
              <span className="text-xs font-medium text-rose-ink">Sold out</span>
            )}
          </div>

          {(product.shortDescription || product.description) && (
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {product.description || product.shortDescription}
            </p>
          )}

          {options.length > 0 && (
            <div className="mt-5 space-y-4 border-t border-line pt-5">
              {options.map((option) => (
                <div key={option.id}>
                  <label className="field-label flex items-center gap-1">
                    {option.name}
                    {option.required && <span className="text-rose-ink">*</span>}
                  </label>
                  {option.type === 'select' && option.values ? (
                    <div className="flex flex-wrap gap-2">
                      {option.values.split(',').map((rawVal) => {
                        const trimmed = rawVal.trim();
                        const selected = values[option.name] === trimmed;
                        return (
                          <button
                            key={trimmed}
                            type="button"
                            onClick={() => setValues((cur) => ({ ...cur, [option.name]: trimmed }))}
                            className={cn(
                              'rounded-full border px-3.5 py-2 text-xs transition',
                              selected
                                ? 'border-gold bg-gold/20 font-medium text-chocolate'
                                : 'border-line-strong bg-paper/80 text-ink-soft hover:border-gold',
                            )}
                          >
                            {trimmed}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <input
                      value={values[option.name] || ''}
                      onChange={(e) => setValues((cur) => ({ ...cur, [option.name]: e.target.value }))}
                      placeholder={`Add your ${option.name.toLowerCase()}`}
                      className="input py-2.5 text-sm"
                      maxLength={120}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="mt-3 rounded-xl border border-rose/30 bg-rose/10 px-3 py-2 text-xs text-rose-ink">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <div className="flex h-12 items-center rounded-full border border-line-strong bg-paper px-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-blush disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(max, q + 1))}
                disabled={quantity >= max}
                aria-label="Increase quantity"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-blush disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              disabled={soldOut}
              className="btn btn-primary h-12 flex-1"
            >
              <ShoppingBag className="h-4 w-4" />
              {soldOut ? 'Sold out' : `Add to Cart`}
            </button>

            <button
              type="button"
              onClick={() =>
                toggleItem({
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.price,
                  image: product.images[0]?.url || '',
                  categoryName: product.category?.name,
                  stock: product.stock,
                })
              }
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={cn(
                'inline-flex h-12 w-12 items-center justify-center rounded-full border transition',
                saved
                  ? 'border-rose-ink bg-rose-ink text-white'
                  : 'border-line-strong bg-paper text-ink hover:border-rose-ink hover:text-rose-ink',
              )}
            >
              <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
            </button>
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="link-underline inline-flex items-center gap-2"
            >
              View full product page <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
