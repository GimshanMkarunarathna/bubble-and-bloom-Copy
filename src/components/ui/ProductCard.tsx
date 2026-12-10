'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import { formatLKR } from '@/lib/money';
import { getCompareAtPrice, getDiscountPercent } from '@/lib/catalog-meta';
import { cartKey, useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useQuickView, type QuickViewOption } from '@/components/providers/QuickViewProvider';
import { useToast } from '@/components/providers/ToastProvider';
import type { OrderStatus, PaymentStatus } from '@prisma/client';
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  PAYMENT_STATUS_LABEL,
  PAYMENT_STATUS_STYLE,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

export type ProductCardProduct = {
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

export function ProductCard({ product, priority = false }: { product: ProductCardProduct; priority?: boolean }) {
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { openQuickView } = useQuickView();
  const { toast } = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const image = product.images[0];
  const hoverImage = product.images[1];
  const soldOut = product.stock <= 0;
  const saved = hasItem(product.id);
  const compareAt = getCompareAtPrice(product.slug, product.price);
  const discountPct = getDiscountPercent(product.slug, product.price);

  function handleAddToCart() {
    if (soldOut) return;

    const options = product.options || [];
    const needsCustomText = options.some((opt) => opt.required && opt.type !== 'select');
    if (needsCustomText) {
      openQuickView(product);
      return;
    }

    const defaultChosen = options
      .filter((opt) => opt.type === 'select' && opt.values)
      .map((opt) => ({
        name: opt.name,
        value: opt.values!.split(',')[0].trim(),
      }));

    addItem({
      key: cartKey(product.id, defaultChosen),
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: image?.url || '',
      price: product.price,
      quantity: 1,
      options: defaultChosen,
    });
    toast(`${product.name} added to your bag.`);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper p-2.5 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-lift sm:p-3.5">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-blush">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          {image ? (
            <Image
              src={image.url}
              alt={image.alt || product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 25vw"
              className={cn(
                'object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]',
                hoverImage && 'group-hover:opacity-0',
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs uppercase tracking-label text-muted">
              Image coming soon
            </div>
          )}
          {hoverImage && (
            <Image
              src={hoverImage.url}
              alt={hoverImage.alt || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 25vw"
              className="object-cover opacity-0 transition duration-[800ms] ease-out group-hover:scale-[1.05] group-hover:opacity-100"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-burgundy/40 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
        </Link>

        {/* Clean architectural top-left merchandising tag */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10">
          {soldOut ? (
            <span className="inline-block bg-chocolate/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur-sm">
              Sold Out
            </span>
          ) : discountPct ? (
            <span className="inline-block bg-burgundy px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream shadow-soft">
              Save {discountPct}%
            </span>
          ) : product.isNewArrival ? (
            <span className="inline-block bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-chocolate shadow-soft">
              New
            </span>
          ) : null}
        </div>

        {/* Top-right Wishlist Heart (min 40px target, crisp interactive control) */}
        <button
          type="button"
          onClick={() =>
            toggleItem({
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: image?.url || '',
              categoryName: product.category?.name,
              stock: product.stock,
            })
          }
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={cn(
            'absolute right-2.5 top-2.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300',
            saved
              ? 'border-burgundy bg-burgundy text-cream shadow-soft'
              : 'border-white/80 bg-ivory/85 text-ink shadow-glass-sm backdrop-blur-md hover:scale-105 hover:border-burgundy hover:text-burgundy',
          )}
        >
          <Heart className={cn('h-4 w-4', saved && 'fill-current')} strokeWidth={1.7} />
        </button>

        {/* Quick View trigger */}
        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`Quick view ${product.name}`}
          className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex min-h-[38px] items-center justify-center gap-2 rounded-full border border-white/85 bg-ivory/90 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink shadow-glass-sm backdrop-blur-md transition-all duration-300 hover:bg-white sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5 text-wine" />
          Quick View
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5">
        {product.category && (
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-gold-ink">
            {product.category.name}
          </p>
        )}

        <h3 className="mt-1 font-serif text-[19px] font-medium leading-[1.22] text-ink transition-colors group-hover:text-burgundy sm:text-[21px]">
          <Link href={`/product/${product.slug}`} className="line-clamp-2">
            {product.name}
          </Link>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
          <p className="text-[15px] font-semibold tabular-nums text-ink sm:text-base">{formatLKR(product.price)}</p>
          {compareAt && (
            <p className="text-xs tabular-nums text-muted line-through">{formatLKR(compareAt)}</p>
          )}
        </div>

        {product.shortDescription && (
          <p className="mt-1.5 hidden line-clamp-2 text-[13px] leading-relaxed text-muted sm:block">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-3.5">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={soldOut}
            className={cn(
              'flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] transition-all duration-300',
              soldOut
                ? 'cursor-not-allowed border border-line bg-cream text-muted'
                : justAdded
                  ? 'bg-emerald-800 text-white shadow-soft'
                  : 'border border-burgundy bg-burgundy text-cream hover:border-wine hover:bg-wine hover:shadow-burgundy',
            )}
          >
            {soldOut ? (
              'Sold Out'
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4" /> Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] ring-1',
        ORDER_STATUS_STYLE[status],
        className,
      )}
    >
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

export function PaymentStatusBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] ring-1',
        PAYMENT_STATUS_STYLE[status],
        className,
      )}
    >
      {PAYMENT_STATUS_LABEL[status]}
    </span>
  );
}
