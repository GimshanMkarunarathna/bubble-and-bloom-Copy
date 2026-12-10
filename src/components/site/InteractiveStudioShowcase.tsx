'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Eye, ShoppingBag } from 'lucide-react';
import type { ProductCardProduct } from '@/components/ui/ProductCard';
import { formatLKR } from '@/lib/money';
import { getCompareAtPrice, getDiscountPercent } from '@/lib/catalog-meta';
import { cartKey, useCart } from '@/components/providers/CartProvider';
import { useQuickView } from '@/components/providers/QuickViewProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn } from '@/lib/utils';

export function InteractiveStudioShowcase({
  products,
}: {
  products: ProductCardProduct[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const { addItem } = useCart();
  const { openQuickView } = useQuickView();
  const { toast } = useToast();

  const items = products.slice(0, 4);
  if (items.length === 0) return null;

  const active = items[selectedIndex] || items[0];
  const compareAt = getCompareAtPrice(active.slug, active.price);
  const discountPct = getDiscountPercent(active.slug, active.price);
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
    <section className="relative overflow-hidden border-y border-line bg-blush/55 py-20 sm:py-24">
      <div className="container-site">
        <SectionHeading
          eyebrow="Interactive Studio Styling"
          title={
            <>
              Preview the Unboxing. <em className="italic text-wine">Style the Gesture.</em>
            </>
          }
          description="Select any signature gift below to inspect the silhouette, compare pairing notes, or add the complete studio presentation directly to your bag."
        />

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          {/* Active Gift Spotlight Frame */}
          <div className="relative overflow-hidden rounded-3xl border border-gold/40 bg-paper p-3 shadow-lift">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-blush">
              {active.images[0]?.url && (
                <div key={active.id} className="animate-scale-in relative h-full w-full">
                  <Image
                    src={active.images[0].url}
                    alt={active.images[0].alt || active.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover transition duration-700 ease-out"
                  />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-chocolate/80 via-transparent to-transparent" />

              {discountPct && !soldOut && (
                <span className="absolute left-4 top-4 bg-burgundy px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream shadow-soft">
                  Save {discountPct}%
                </span>
              )}

              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/45 bg-ivory/90 p-5 shadow-glass backdrop-blur-xl">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    {active.category && (
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
                        {active.category.name}
                      </p>
                    )}
                    <h3 className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">
                      {active.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold tabular-nums text-burgundy">
                      {formatLKR(active.price)}
                    </p>
                    {compareAt && (
                      <p className="text-xs tabular-nums text-muted line-through">
                        {formatLKR(compareAt)}
                      </p>
                    )}
                  </div>
                </div>

                {active.shortDescription && (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                    {active.shortDescription}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddActive}
                    disabled={soldOut}
                    className="btn btn-primary btn-sm flex-1 sm:flex-none"
                  >
                    {soldOut ? (
                      'Sold Out'
                    ) : justAddedId === active.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Added to Bag
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5" /> Add Gift to Bag
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openQuickView(active)}
                    className="btn btn-ghost btn-sm"
                  >
                    <Eye className="h-3.5 w-3.5" /> Quick View
                  </button>
                  <Link
                    href={`/product/${active.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-burgundy hover:text-wine"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Selector Stack */}
          <div className="space-y-3.5">
            {items.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const itemCompareAt = getCompareAtPrice(item.slug, item.price);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-all duration-300 sm:p-4',
                    isSelected
                      ? 'border-burgundy bg-paper shadow-lift ring-1 ring-gold/60'
                      : 'border-line bg-paper/75 hover:border-gold hover:bg-paper',
                  )}
                >
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-blush sm:h-24 sm:w-20">
                    {item.images[0]?.url && (
                      <Image
                        src={item.images[0].url}
                        alt={item.images[0].alt || item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      {item.category && (
                        <>
                          <span>·</span>
                          <span className="truncate">{item.category.name}</span>
                        </>
                      )}
                    </div>
                    <h4 className="mt-1 truncate font-serif text-xl font-medium text-ink sm:text-2xl">
                      {item.name}
                    </h4>
                    <div className="mt-1.5 flex items-baseline gap-2.5">
                      <span className="text-sm font-semibold tabular-nums text-burgundy">
                        {formatLKR(item.price)}
                      </span>
                      {itemCompareAt && (
                        <span className="text-xs tabular-nums text-muted line-through">
                          {formatLKR(itemCompareAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={cn(
                      'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition',
                      isSelected
                        ? 'border-burgundy bg-burgundy text-cream'
                        : 'border-line-strong text-muted',
                    )}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
