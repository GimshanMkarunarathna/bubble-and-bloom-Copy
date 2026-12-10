'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { cartKey, useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatLKR } from '@/lib/money';

export function WishlistDrawer() {
  const { items, isOpen, closeWishlist, removeItem } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Saved wishlist">
      <button
        type="button"
        aria-label="Close wishlist"
        className="absolute inset-0 bg-chocolate/40 backdrop-blur-[3px]"
        onClick={closeWishlist}
      />
      <aside className="glass-panel absolute right-0 top-0 flex h-full w-full max-w-md flex-col rounded-l-3xl border-l border-white/80 bg-ivory/92 shadow-lift animate-slide-in">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-ink">Saved favourites</p>
            <h2 className="mt-1 font-serif text-2xl text-ink">
              Wishlist <span className="text-sm text-muted">({items.length})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeWishlist}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper/80 text-ink transition hover:border-ink"
            aria-label="Close wishlist"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose-ink">
              <Heart className="h-7 w-7" strokeWidth={1.4} />
            </span>
            <h3 className="mt-5 font-serif text-2xl text-ink">No saved gifts yet</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Tap the heart icon on any balloon bouquet or gift box to keep your shortlist ready.
            </p>
            <Link href="/shop" onClick={closeWishlist} className="btn btn-primary mt-7">
              Browse gifts
            </Link>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-2">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 border-b border-line py-5">
                <Link
                  href={`/product/${item.slug}`}
                  onClick={closeWishlist}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-blush"
                >
                  {item.image && <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  {item.categoryName && (
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold-ink">
                      {item.categoryName}
                    </span>
                  )}
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeWishlist}
                    className="mt-0.5 font-serif text-lg leading-tight text-ink hover:text-rose-ink"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-ink">{formatLKR(item.price)}</p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    {item.stock > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          addItem({
                            key: cartKey(item.id, []),
                            productId: item.id,
                            slug: item.slug,
                            name: item.name,
                            image: item.image,
                            price: item.price,
                            quantity: 1,
                            options: [],
                          });
                          toast(`${item.name} added to your bag.`);
                          closeWishlist();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3.5 py-2 text-[11px] font-medium text-cream transition hover:bg-wine"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Add to cart
                      </button>
                    ) : (
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeWishlist}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-ink"
                      >
                        View details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-blush hover:text-rose-ink"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
