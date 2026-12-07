'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { formatLKR } from '@/lib/money';
import { EmptyState } from '@/components/ui/EmptyState';

export function CartView({ deliveryFee, freeDeliveryThreshold }: { deliveryFee: number; freeDeliveryThreshold: number }) {
  const { items, subtotal, updateQuantity, removeItem, hydrated } = useCart();

  const qualifies = freeDeliveryThreshold > 0 && subtotal >= freeDeliveryThreshold;
  const estimatedDelivery = items.length === 0 ? 0 : qualifies ? 0 : deliveryFee;
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {[0, 1].map((index) => (
            <div key={index} className="flex gap-4 border-b border-line py-6">
              <div className="skeleton h-32 w-28" />
              <div className="flex-1 space-y-3 py-2">
                <div className="skeleton h-5 w-1/2" />
                <div className="skeleton h-3 w-1/3" />
                <div className="skeleton h-8 w-28" />
              </div>
            </div>
          ))}
        </div>
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-9 w-9" />}
        title="Your bag is empty"
        description="A little something thoughtful is waiting. Explore our collections to find the perfect gift."
        action={{ label: 'Explore the collection', href: '/shop' }}
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
      <div>
        <div className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <div key={item.key} className="flex gap-4 py-6 sm:gap-6">
              <Link href={`/product/${item.slug}`} className="relative h-32 w-24 shrink-0 overflow-hidden border border-line bg-blush sm:h-36 sm:w-28">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover transition duration-500 hover:scale-105" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/product/${item.slug}`} className="font-serif text-xl leading-tight hover:text-rose-ink">
                      {item.name}
                    </Link>
                    {item.options.length > 0 && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                        {item.options.map((option) => `${option.name}: ${option.value}`).join(' · ')}
                      </p>
                    )}
                    {item.personalization && <p className="mt-1 text-[11px] italic text-muted">“{item.personalization}”</p>}
                  </div>
                  <p className="shrink-0 text-sm font-medium">{formatLKR(item.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex items-end justify-between gap-4 pt-4">
                  <div className="flex items-center border border-line-strong">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="inline-flex h-9 w-9 items-center justify-center hover:bg-cream"
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-9 text-center text-xs">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="inline-flex h-9 w-9 items-center justify-center hover:bg-cream disabled:opacity-40"
                      disabled={item.quantity >= 50}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-label text-muted transition hover:text-rose-ink"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-between">
          <Link href="/shop" className="link-underline">
            Continue shopping
          </Link>
          <p className="text-[11px] text-muted">Prices include gift wrapping.</p>
        </div>
      </div>

      <aside className="h-fit border border-line bg-paper lg:sticky lg:top-32">
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
        <div className="p-6">
        <h2 className="font-serif text-2xl">Order summary</h2>
        <div className="mt-5 space-y-3 border-b border-line pb-5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <span>{formatLKR(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Delivery</span>
            <span>{estimatedDelivery === 0 ? 'Complimentary' : formatLKR(estimatedDelivery)}</span>
          </div>
        </div>
        <div className="flex items-center justify-between py-4">
          <span className="text-[10px] font-medium uppercase tracking-label">Estimated total</span>
          <span className="font-serif text-xl">{formatLKR(subtotal + estimatedDelivery)}</span>
        </div>
        {freeDeliveryThreshold > 0 && (
          <div className="mb-4">
            <div className="h-1 w-full overflow-hidden bg-line">
              <div
                className="h-full bg-gold transition-all duration-700"
                style={{ width: `${Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100))}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
              {qualifies
                ? 'Complimentary delivery unlocked — beautifully done.'
                : `Add ${formatLKR(remaining)} more for complimentary delivery.`}
            </p>
          </div>
        )}
        <Link href="/checkout" className="btn btn-primary w-full">
          Continue to checkout <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <p className="mt-4 text-center text-[10px] leading-relaxed text-muted">
          Secure checkout · Guest checkout available
        </p>
        <div className="mt-5 border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
          <p className="font-medium text-ink-soft">A note on delivery</p>
          <p className="mt-1.5">We will confirm your preferred delivery date by phone or WhatsApp after your order.</p>
        </div>
        </div>
      </aside>
    </div>
  );
}
