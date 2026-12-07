'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { cn } from '@/lib/utils';

type NavCategory = { name: string; slug: string };

function RouteChangeListener({
  onRouteChange,
}: {
  onRouteChange: (routeKey: string, category: string) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const category = searchParams.get('category') || '';

  useEffect(() => {
    onRouteChange(`${pathname}?${search}`, category);
  }, [pathname, search, category, onRouteChange]);

  return null;
}

export function SiteHeader({
  brandName,
  tagline,
  logoUrl,
  shopMenuSpotlight,
  categories,
  customerName,
  announcement,
  seasonal,
}: {
  brandName: string;
  tagline: string;
  logoUrl: string;
  shopMenuSpotlight?: { url: string; alt: string };
  categories: NavCategory[];
  customerName: string | null;
  announcement: string;
  seasonal: boolean;
  seasonalGreeting?: string;
}) {
  const { count, openCart, hydrated } = useCart();
  const { count: wishlistCount, openWishlist, hydrated: wishlistHydrated } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [shopOpen, setShopOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  const shopMenuRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimer = useRef<number | null>(null);

  const closeAllMenus = useCallback(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setShopOpen(false);
  }, []);

  const handleRouteChange = useCallback(
    (_routeKey: string, category: string) => {
      setActiveCategory(category);
      closeAllMenus();
    },
    [closeAllMenus],
  );

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeAllMenus();
      }
    }
    function handlePointerDown(event: MouseEvent) {
      if (shopMenuRef.current && !shopMenuRef.current.contains(event.target as Node)) {
        setShopOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [closeAllMenus]);

  function openShopHover() {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setShopOpen(true);
  }

  function closeShopHover() {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
    }
    hoverCloseTimer.current = window.setTimeout(() => {
      setShopOpen(false);
    }, 120);
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    closeAllMenus();
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
  }

  const navLink =
    'whitespace-nowrap text-[13px] font-medium tracking-[0.03em] text-ink transition-colors duration-200 hover:text-rose-ink';

  const isShopGeneric =
    (pathname.startsWith('/shop') &&
      activeCategory !== 'balloon-bouquets' &&
      activeCategory !== 'premium-gift-boxes') ||
    pathname.startsWith('/product');

  return (
    <header className="sticky top-0 z-50 w-full">
      <Suspense fallback={null}>
        <RouteChangeListener onRouteChange={handleRouteChange} />
      </Suspense>

      <div className="relative overflow-hidden bg-[linear-gradient(90deg,#3d1c11_0%,#4a2417_50%,#3d1c11_100%)] px-4 py-2 text-center text-[11px] font-medium tracking-[0.1em] text-cream/95">
        <span className="relative inline-flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.6} />
          <span className="truncate">{announcement}</span>
          <Sparkles className="hidden h-3.5 w-3.5 shrink-0 text-gold sm:inline" strokeWidth={1.6} />
        </span>
      </div>

      <div className="border-b border-white/65 bg-ivory/85 shadow-glass-sm backdrop-blur-xl">
        <div className="container-site">
          <div className="flex h-[74px] items-center justify-between gap-3 lg:h-[86px]">
            <div className="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setShopOpen(false);
                  setMobileOpen(true);
                }}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper/80 text-ink transition hover:border-gold hover:text-rose-ink"
              >
                <Menu className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="hidden shrink-0 lg:block">
              <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="md" href="/" />
            </div>
            <div className="lg:hidden">
              <span className="block sm:hidden">
                <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="sm" href="/" />
              </span>
              <span className="hidden sm:block">
                <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="md" href="/" />
              </span>
            </div>

            <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-7">
              <Link
                href="/"
                onClick={closeAllMenus}
                className={cn(navLink, 'hover-underline', pathname === '/' && 'text-rose-ink')}
              >
                Home
              </Link>

              <div
                ref={shopMenuRef}
                className="relative flex items-center gap-0.5"
                onMouseEnter={openShopHover}
                onMouseLeave={closeShopHover}
              >
                <Link
                  href="/shop"
                  onClick={closeAllMenus}
                  className={cn(navLink, 'hover-underline', isShopGeneric && 'text-rose-ink')}
                >
                  Shop
                </Link>
                <button
                  type="button"
                  onClick={() => setShopOpen((open) => !open)}
                  aria-label="Toggle shop collections menu"
                  aria-expanded={shopOpen}
                  aria-haspopup="true"
                  className={cn(
                    'inline-flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-blush/70 hover:text-rose-ink',
                    shopOpen && 'text-rose-ink',
                  )}
                >
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 transition-transform duration-200', shopOpen && 'rotate-180')}
                  />
                </button>

                {shopOpen && (
                  <div className="absolute left-1/2 top-full z-50 w-[720px] -translate-x-1/2 pt-5">
                    <div className="glass-panel animate-fade-in rounded-3xl bg-ivory/95 p-6 shadow-lift">
                      <div className="grid grid-cols-[1fr_1fr_230px] gap-6">
                        <div className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-1">
                          {categories.map((category) => (
                            <Link
                              key={category.slug}
                              href={`/shop?category=${category.slug}`}
                              onClick={closeAllMenus}
                              className={cn(
                                'rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-blush/70 hover:text-rose-ink',
                                activeCategory === category.slug ? 'bg-blush/80 text-rose-ink' : 'text-ink-soft',
                              )}
                            >
                              {category.name}
                            </Link>
                          ))}
                        </div>
                        <Link
                          href="/shop?sort=featured"
                          onClick={closeAllMenus}
                          className="group relative block min-h-[210px] overflow-hidden rounded-2xl bg-blush"
                        >
                          {shopMenuSpotlight?.url && (
                            <Image
                              src={shopMenuSpotlight.url}
                              alt={shopMenuSpotlight.alt || 'Curated balloon bouquet and luxury gift boxes'}
                              fill
                              sizes="230px"
                              className="object-cover transition duration-700 group-hover:scale-105"
                            />
                          )}
                          <span className="absolute inset-0 bg-gradient-to-t from-chocolate/80 via-chocolate/15 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-4">
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                              {seasonal ? 'Limited edit' : 'Curated studio'}
                            </span>
                            <span className="mt-1 block font-serif text-xl text-white">
                              Signature Gift Combos
                            </span>
                          </span>
                        </Link>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
                        <p className="text-xs text-muted">Same-day &amp; scheduled gift delivery across Sri Lanka</p>
                        <Link
                          href="/shop"
                          onClick={closeAllMenus}
                          className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-ink hover:text-ink"
                        >
                          Explore all gifts →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/shop?category=balloon-bouquets"
                onClick={closeAllMenus}
                className={cn(
                  navLink,
                  'hover-underline',
                  pathname === '/shop' && activeCategory === 'balloon-bouquets' && 'text-rose-ink',
                )}
              >
                Balloons
              </Link>
              <Link
                href="/shop?category=premium-gift-boxes"
                onClick={closeAllMenus}
                className={cn(
                  navLink,
                  'hover-underline',
                  pathname === '/shop' && activeCategory === 'premium-gift-boxes' && 'text-rose-ink',
                )}
              >
                Gift Boxes
              </Link>
              <Link
                href="/about"
                onClick={closeAllMenus}
                className={cn(navLink, 'hover-underline', pathname === '/about' && 'text-rose-ink')}
              >
                Our Story
              </Link>
              <Link
                href="/contact"
                onClick={closeAllMenus}
                className={cn(navLink, 'hover-underline', pathname === '/contact' && 'text-rose-ink')}
              >
                Contact
              </Link>
            </nav>

            <div className="flex items-center justify-end gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  setShopOpen(false);
                  setMobileOpen(false);
                  setSearchOpen((open) => !open);
                }}
                aria-label="Search gifts"
                aria-expanded={searchOpen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-transparent text-ink transition hover:border-line hover:bg-paper/80 hover:text-rose-ink"
              >
                {searchOpen ? <X className="h-[19px] w-[19px]" /> : <Search className="h-[19px] w-[19px]" strokeWidth={1.6} />}
              </button>

              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  openWishlist();
                }}
                aria-label={`Open wishlist with ${wishlistCount} items`}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-transparent text-ink transition hover:border-line hover:bg-paper/80 hover:text-rose-ink"
              >
                <Heart className="h-[19px] w-[19px]" strokeWidth={1.6} />
                {wishlistHydrated && wishlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-chocolate ring-2 ring-ivory">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <Link
                href={customerName ? '/account' : '/account/login'}
                onClick={closeAllMenus}
                aria-label={customerName ? 'Your account' : 'Sign in'}
                className="hidden h-11 w-11 items-center justify-center rounded-full border border-transparent text-ink transition hover:border-line hover:bg-paper/80 hover:text-rose-ink sm:inline-flex"
              >
                <User className="h-[19px] w-[19px]" strokeWidth={1.6} />
              </Link>

              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  openCart();
                }}
                aria-label={`Open cart with ${count} items`}
                className="relative inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-paper/85 px-3.5 text-ink shadow-glass-sm transition hover:border-gold hover:text-rose-ink"
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span className="hidden text-xs font-medium sm:inline">Bag</span>
                {hydrated && count > 0 && (
                  <span className="flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-rose-ink px-1.5 text-[10px] font-semibold text-white">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="glass-panel absolute inset-x-0 top-full z-40 animate-fade-in border-b border-gold/25 bg-ivory/95 shadow-soft">
          <form onSubmit={submitSearch} className="container-site py-7">
            <div className="flex items-center gap-4 border-b border-line-strong pb-4">
              <Search className="h-5 w-5 shrink-0 text-gold" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search balloon bouquets, birthday boxes, personalised gifts…"
                className="w-full border-0 bg-transparent text-lg text-ink outline-none placeholder:text-muted/65 sm:text-xl"
                aria-label="Search gifts"
              />
              <button type="submit" className="btn btn-primary btn-sm shrink-0">
                Search
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Popular searches</span>
              {['Balloon', 'Birthday', 'Gift Box', 'Personalized', 'Roses', 'Surprise'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    closeAllMenus();
                    router.push(`/shop?q=${encodeURIComponent(term)}`);
                  }}
                  className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs font-medium text-ink-soft transition hover:border-gold hover:bg-blush/50 hover:text-rose-ink"
                >
                  {term}
                </button>
              ))}
            </div>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-chocolate/45 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[88%] max-w-sm overflow-y-auto rounded-r-3xl bg-ivory/95 px-6 py-5 shadow-lift backdrop-blur-2xl animate-slide-in">
            <div className="flex items-center justify-between">
              <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="sm" href="/" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-6 flex flex-col">
              {[
                { href: '/', label: 'Home' },
                { href: '/shop', label: 'Shop all gifts' },
                { href: '/shop?category=balloon-bouquets', label: 'Balloon Bouquets' },
                { href: '/shop?category=premium-gift-boxes', label: 'Premium Gift Boxes' },
                { href: '/about', label: 'Our Story' },
                { href: '/contact', label: 'Contact Studio' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeAllMenus}
                  className="border-b border-line py-3.5 font-serif text-2xl text-ink transition hover:text-rose-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <p className="eyebrow mt-8">8 Gift Collections</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  onClick={closeAllMenus}
                  className="rounded-xl border border-line bg-paper/80 px-3 py-2.5 text-xs font-medium leading-snug text-ink-soft hover:border-gold hover:text-rose-ink"
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2.5">
              <Link
                href={customerName ? '/account' : '/account/login'}
                onClick={closeAllMenus}
                className="btn btn-sm"
              >
                {customerName ? 'My account' : 'Sign in'}
              </Link>
              <Link href="/cart" onClick={closeAllMenus} className="btn btn-primary btn-sm">
                View bag
              </Link>
            </div>
            <p className="mt-5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Hand-delivered across Sri Lanka
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
