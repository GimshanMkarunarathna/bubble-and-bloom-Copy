'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Eye, ShoppingBag } from 'lucide-react';
import type { ProductCardProduct } from '@/components/ui/ProductCard';
import { formatLKR } from '@/lib/money';
import { getCompareAtPrice } from '@/lib/catalog-meta';
import { cartKey, useCart } from '@/components/providers/CartProvider';
import { useQuickView } from '@/components/providers/QuickViewProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/lib/utils';

const FAN_POSE = [
  { rotate: -11, translateY: 26, shiftX: 12 },
  { rotate: -5.5, translateY: 9, shiftX: 6 },
  { rotate: 0, translateY: 0, shiftX: 0 },
  { rotate: 5.5, translateY: 9, shiftX: -6 },
  { rotate: 11, translateY: 26, shiftX: -12 },
];

export function FannedGiftDeck({ products }: { products: ProductCardProduct[] }) {
  const deck = products.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(Math.min(2, Math.max(0, deck.length - 1)));
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const { addItem } = useCart();
  const { openQuickView } = useQuickView();
  const { toast } = useToast();

  if (deck.length === 0) return null;

  const active = deck[activeIndex] || deck[0];
  const compareAt = getCompareAtPrice(active.slug, active.price);
  const soldOut = active.stock <= 0;

  function handleAddActive() {
    if (soldOut) return;
    const options = active.options || [];
    const needsCustomText = options.some((opt) => opt.required && opt.type !== 'select');
    if (needsCustomText) {
      openQuickView(active);
      return;
    }

    const chosen = options
      .filter((opt) => opt.type === 'select' && opt.values)
      .map((opt) => ({ name: opt.name, value: opt.values!.split(',')[0].trim() }));

    addItem({
      key: cartKey(active.id, chosen),
      productId: active.id,
      slug: active.slug,
      name: active.name,
      image: active.images[0]?.url || '',
      price: active.price,
      quantity: 1,
      options: chosen,
    });
    toast(`${active.name} added to your bag.`);
    setJustAddedId(active.id);
    window.setTimeout(() => setJustAddedId(null), 1600);
  }

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#5B1725_0%,#35221F_100%)] py-20 text-cream sm:py-28">
      <div className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-8 h-96 w-96 rounded-full bg-wine/40 blur-3xl" />

      <div className="container-site relative">
        <Reveal variant="up" className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mx-auto mb-3.5 justify-center !text-gold-soft">Collector Editions</p>
          <h2 className="display text-[clamp(2.3rem,4.8vw,3.9rem)] text-cream">
            Pick a Gift World. <em className="italic text-gold">Feel the Craft.</em>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-cream/80">
            Hover or tap any signature piece in the studio fan to bring it forward, inspect its details, or add it directly to your bag.
          </p>
        </Reveal>

        {/* Desktop Interactive Fanned Card Deck */}
        <div className="mt-14 hidden items-center justify-center pt-6 pb-8 md:flex">
          <div className="flex items-center justify-center">
            {deck.map((product, index) => {
              const pose = FAN_POSE[index] || FAN_POSE[2];
              const isActive = index === activeIndex;
              const offsetFromActive = index - activeIndex;

              const dynamicTransform = isActive
                ? 'translate3d(0, -28px, 0) rotate(0deg) scale(1.07)'
                : `translate3d(${pose.shiftX + offsetFromActive * 6}px, ${pose.translateY}px, 0) rotate(${pose.rotate}deg) scale(0.95)`;

              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Preview ${product.name}`}
                  aria-pressed={isActive}
                  style={{ transform: dynamicTransform }}
                  className={cn(
                    'sheen-hover group relative -mx-5 aspect-[3/4] w-[205px] overflow-hidden rounded-3xl border bg-chocolate text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:-mx-4 lg:w-[238px]',
                    isActive
                      ? 'z-30 border-gold shadow-[0_36px_80px_-22px_rgba(0,0,0,0.72),0_0_0_1px_rgba(214,180,119,0.75)]'
                      : 'z-10 border-gold/30 opacity-85 shadow-lift hover:opacity-100',
                  )}
                >
                  {product.images[0]?.url && (
                    <Image
                      src={product.images[0].url}
                      alt={product.images[0].alt || product.name}
                      fill
                      sizes="240px"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                  <div
                    className={cn(
                      'absolute inset-0 transition duration-500',
                      isActive
                        ? 'bg-gradient-to-t from-chocolate/90 via-burgundy/20 to-transparent'
                        : 'bg-gradient-to-t from-chocolate/85 via-chocolate/35 to-chocolate/15',
                    )}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
                      {String(index + 1).padStart(2, '0')} · {product.category?.name || 'Atelier'}
                    </p>
                    <p className="mt-1 line-clamp-2 font-serif text-lg leading-tight text-cream">
                      {product.name}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold tabular-nums text-gold">
                      {formatLKR(product.price)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Interactive Horizontal Deck */}
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:hidden">
          {deck.map((product, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={cn(
                  'relative aspect-[3/4] w-[68%] shrink-0 snap-center overflow-hidden rounded-3xl border text-left transition-all duration-300',
                  isActive ? 'scale-100 border-gold shadow-lift' : 'scale-[0.95] border-gold/25 opacity-80',
                )}
              >
                {product.images[0]?.url && (
                  <Image
                    src={product.images[0].url}
                    alt={product.images[0].alt || product.name}
                    fill
                    sizes="260px"
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-chocolate/90 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
                    {product.category?.name || 'Signature'}
                  </p>
                  <p className="mt-1 font-serif text-xl text-cream">{product.name}</p>
                  <p className="mt-1 text-xs font-semibold tabular-nums text-gold">{formatLKR(product.price)}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Spotlight Details & Instant Purchase Dock */}
        <div
          key={active.id}
          className="animate-fade-up mx-auto mt-6 flex max-w-3xl flex-col items-start justify-between gap-5 rounded-3xl border border-gold/35 bg-chocolate/55 p-6 backdrop-blur-xl sm:flex-row sm:items-center"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              Selected in Studio · {active.category?.name || 'Curated Edit'}
            </p>
            <h3 className="mt-1 font-serif text-2xl text-cream sm:text-3xl">{active.name}</h3>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span className="text-base font-semibold tabular-nums text-gold-soft">
                {formatLKR(active.price)}
              </span>
              {compareAt && (
                <span className="text-xs tabular-nums text-cream/50 line-through">
                  {formatLKR(compareAt)}
                </span>
              )}
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={handleAddActive}
              disabled={soldOut}
              className="btn btn-gold btn-sm flex-1 sm:flex-none"
            >
              {soldOut ? (
                'Sold Out'
              ) : justAddedId === active.id ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => openQuickView(active)}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-cream/35 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition hover:border-gold hover:text-gold-soft"
            >
              <Eye className="h-3.5 w-3.5" /> Quick View
            </button>
            <Link
              href={`/product/${active.slug}`}
              className="inline-flex min-h-[40px] items-center gap-1 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-soft transition hover:text-cream"
            >
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
