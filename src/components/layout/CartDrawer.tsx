'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { formatLKR } from '@/lib/money';

export function CartDrawer({ deliveryFee, freeDeliveryThreshold }: { deliveryFee: number; freeDeliveryThreshold: number }) {
  const { items, isOpen, closeCart, subtotal, updateQuantity, removeItem } = useCart();
  if (!isOpen) return null;

  const remaining = freeDeliveryThreshold > 0 ? Math.max(0, freeDeliveryThreshold - subtotal) : 0;
  const progress = freeDeliveryThreshold > 0 ? Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100)) : 100;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button type="button" aria-label="Close cart" className="absolute inset-0 bg-chocolate/40 backdrop-blur-[3px]" onClick={closeCart} />
      <aside className="glass-panel absolute right-0 top-0 flex h-full w-full max-w-md flex-col rounded-l-3xl border-l border-white/80 bg-ivory/95 shadow-lift animate-slide-in">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Your selection</p>
            <h2 className="mt-1 font-serif text-2xl">Shopping bag <span className="text-sm text-muted">({items.length})</span></h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="inline-flex h-10 w-10 items-center justify-center border border-line text-ink transition hover:border-ink"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="h-9 w-9 text-gold" strokeWidth={1.2} />
            <h3 className="mt-5 font-serif text-2xl">Your bag is waiting</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Choose something thoughtful — we will wrap it beautifully and deliver it across Sri Lanka.
            </p>
            <Link href="/shop" onClick={closeCart} className="btn btn-primary mt-7">
              Explore the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-cream px-5 py-3.5">
              {remaining > 0 ? (
                <>
                  <p className="text-[11px] text-ink-soft">
                    Add {formatLKR(remaining)} more for complimentary delivery
                  </p>
                  <div className="mt-2 h-1 w-full bg-line">
                    <div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </>
              ) : (
                <p className="text-[11px] text-emerald-800">Your order qualifies for complimentary delivery.</p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              {items.map((item) => (
                <div key={item.key} className="flex gap-4 border-b border-line py-5">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-blush">
                    {item.image && <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/product/${item.slug}`} onClick={closeCart} className="font-serif text-lg leading-tight hover:text-burgundy">
                      {item.name}
                    </Link>
                    {item.options.length > 0 && (
                      <p className="mt-1 text-[11px] leading-relaxed text-muted">
                        {item.options.map((option) => `${option.name}: ${option.value}`).join(' · ')}
                      </p>
                    )}
                    {item.personalization && (
                      <p className="mt-0.5 truncate text-[11px] text-muted">“{item.personalization}”</p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-line">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="inline-flex h-7 w-7 items-center justify-center text-ink hover:bg-cream"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="inline-flex h-7 w-7 items-center justify-center text-ink hover:bg-cream"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-medium tabular-nums">{formatLKR(item.price * item.quantity)}</span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-muted transition hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium">{formatLKR(subtotal)}</span>
              </div>
              <p className="mt-1 text-[10px] text-muted">Delivery and discounts calculated at checkout.</p>
              <Link href="/checkout" onClick={closeCart} className="btn btn-primary mt-4 w-full">
                Checkout · {formatLKR(subtotal)}
              </Link>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={closeCart} className="btn btn-ghost btn-sm">
                  View bag
                </Link>
                <button type="button" onClick={closeCart} className="btn btn-ghost btn-sm">
                  Keep shopping
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
