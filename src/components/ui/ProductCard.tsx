import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { formatLKR } from '@/lib/money';
import type { OrderStatus, PaymentStatus } from '@prisma/client';
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  PAYMENT_STATUS_LABEL,
  PAYMENT_STATUS_STYLE,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

type ProductCardProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  shortDescription: string | null;
  isNewArrival: boolean;
  stock: number;
  images: { url: string; alt: string | null }[];
  category?: { name: string; slug: string } | null;
};

export function ProductCard({ product, priority = false }: { product: ProductCardProduct; priority?: boolean }) {
  const image = product.images[0];
  const hoverImage = product.images[1];
  const soldOut = product.stock <= 0;

  return (
    <article className="group relative flex h-full flex-col">
      <Link href={`/product/${product.slug}`} className="relative block overflow-hidden bg-blush">
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          {image ? (
            <Image
              src={image.url}
              alt={image.alt || product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 25vw"
              className={cn(
                'object-cover transition duration-[1100ms] ease-out group-hover:scale-[1.045]',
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
              className="object-cover opacity-0 transition duration-[900ms] ease-out group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-chocolate/25 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
          <div className="pointer-events-none absolute inset-3 border border-white/0 transition duration-500 group-hover:border-white/25" />

          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.isNewArrival && !soldOut && (
              <span className="bg-gold px-2.5 py-1 text-[8.5px] font-medium uppercase tracking-label text-chocolate">
                New
              </span>
            )}
            {soldOut && (
              <span className="bg-chocolate/90 px-2.5 py-1 text-[8.5px] font-medium uppercase tracking-label text-cream">
                Sold out
              </span>
            )}
          </div>

          {!soldOut && (
            <span className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 bg-ivory/95 py-2.5 text-[9px] font-medium uppercase tracking-label text-chocolate opacity-0 backdrop-blur transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              View gift <ArrowUpRight className="h-3 w-3" />
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col pt-3.5 sm:pt-4">
        {product.category && (
          <p className="text-[8px] font-medium uppercase tracking-label text-gold-ink sm:text-[9px]">
            {product.category.name}
          </p>
        )}
        <div className="mt-1.5 flex items-start justify-between gap-3 sm:mt-2">
          <h3 className="font-serif text-[17px] leading-[1.25] text-ink transition group-hover:text-rose-ink sm:text-[20px] lg:text-[22px] lg:leading-tight">
            <Link href={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <p className="shrink-0 pt-0.5 text-[12px] font-medium text-ink sm:text-[13px]">{formatLKR(product.price)}</p>
        </div>
        {product.shortDescription && (
          <p className="mt-1.5 hidden line-clamp-2 text-[13px] leading-relaxed text-muted sm:block">
            {product.shortDescription}
          </p>
        )}
        <div className="mt-auto hidden pt-4 sm:block">
          <Link
            href={`/product/${product.slug}`}
            className="inline-flex items-center gap-2 border-b border-line-strong pb-1 text-[9px] font-medium uppercase tracking-label text-ink transition hover:border-rose-ink hover:text-rose-ink"
          >
            {soldOut ? 'View details' : 'View & personalise'}
            <span aria-hidden className="text-gold">→</span>
          </Link>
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
