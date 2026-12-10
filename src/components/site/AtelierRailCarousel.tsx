'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard, type ProductCardProduct } from '@/components/ui/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn } from '@/lib/utils';

type RailFilter = {
  key: string;
  label: string;
  href: string;
};

const RAIL_FILTERS: RailFilter[] = [
  { key: 'best', label: 'Best Sellers', href: '/shop?sort=featured' },
  { key: 'new', label: 'New Arrivals', href: '/shop?sort=new' },
  { key: 'balloon-bouquets', label: 'Balloon Bouquets', href: '/shop?category=balloon-bouquets' },
  { key: 'premium-gift-boxes', label: 'Luxury Gift Boxes', href: '/shop?category=premium-gift-boxes' },
  { key: 'flower-gift-combos', label: 'Flower Bouquets', href: '/shop?category=flower-gift-combos' },
  { key: 'birthday-gifts', label: 'Birthday Surprises', href: '/shop?category=birthday-gifts' },
  { key: 'personalized-gifts', label: 'Personalized', href: '/shop?category=personalized-gifts' },
  { key: 'special-occasion-gifts', label: 'Special Occasions', href: '/shop?category=special-occasion-gifts' },
];

export function AtelierRailCarousel({
  products,
}: {
  products: (ProductCardProduct & { isFeatured?: boolean })[];
}) {
  const [activeKey, setActiveKey] = useState('best');
  const railRef = useRef<HTMLDivElement | null>(null);

  const visibleProducts = useMemo(() => {
    if (activeKey === 'best') {
      return products.filter((p) => p.isFeatured).slice(0, 8);
    }
    if (activeKey === 'new') {
      const arrivals = products.filter((p) => p.isNewArrival);
      return (arrivals.length > 0 ? arrivals : products).slice(0, 8);
    }
    const matching = products.filter((p) => p.category?.slug === activeKey);
    return (matching.length > 0 ? matching : products).slice(0, 8);
  }, [activeKey, products]);

  const activeFilter = RAIL_FILTERS.find((f) => f.key === activeKey) || RAIL_FILTERS[0];

  function scrollRail(direction: 'prev' | 'next') {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(300, el.clientWidth * 0.72);
    el.scrollBy({ left: direction === 'next' ? distance : -distance, behavior: 'smooth' });
  }

  function selectTab(key: string) {
    setActiveKey(key);
    railRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }

  return (
    <section className="border-y border-line bg-paper py-20 sm:py-24">
      <div className="container-site">
        <SectionHeading
          eyebrow="The Gifting Rail"
          title={
            <>
              Every Gift, <em className="italic text-wine">Ready to Delight.</em>
            </>
          }
          description="Browse best sellers, new studio arrivals, and curated occasions directly along the rail."
          action={
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollRail('prev')}
                aria-label="Scroll products left"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-cream text-ink transition hover:border-burgundy hover:bg-burgundy hover:text-cream"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail('next')}
                aria-label="Scroll products right"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-cream text-ink transition hover:border-burgundy hover:bg-burgundy hover:text-cream"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          }
        />

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter gifts on rail"
          className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {RAIL_FILTERS.map((filter) => {
            const isSelected = activeKey === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectTab(filter.key)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200',
                  isSelected
                    ? 'border-burgundy bg-burgundy text-cream shadow-soft'
                    : 'border-line bg-cream/80 text-ink-soft hover:border-gold hover:bg-blush/50 hover:text-ink',
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Horizontal Studio Rail */}
        <div
          ref={railRef}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        >
          {visibleProducts.map((product, index) => (
            <div
              key={product.id}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-[32%] lg:w-[24%]"
            >
              <ProductCard product={product} priority={index < 4} />
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            Showing {visibleProducts.length} curated pieces in {activeFilter.label}
          </p>
          <Link href={activeFilter.href} className="link-underline">
            View entire {activeFilter.label} edit <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
