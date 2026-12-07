'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useCart } from '@/components/providers/CartProvider';
import { cn } from '@/lib/utils';

type NavCategory = { name: string; slug: string };

export function SiteHeader({
  brandName,
  tagline,
  logoUrl,
  categories,
  customerName,
  announcement,
  seasonal,
  seasonalGreeting,
}: {
  brandName: string;
  tagline: string;
  logoUrl: string;
  categories: NavCategory[];
  customerName: string | null;
  announcement: string;
  seasonal: boolean;
  seasonalGreeting: string;
}) {
  const { count, openCart, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [shopOpen, setShopOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setShopOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    setSearchOpen(false);
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
  }

  const navLink = 'text-[10px] font-medium uppercase tracking-label text-ink transition hover:text-rose-ink';

  return (
    <header className="sticky top-0 z-50">
      <div className="relative overflow-hidden bg-[linear-gradient(90deg,#3d1c11_0%,#4a2417_50%,#3d1c11_100%)] px-4 py-2.5 text-center text-[8px] font-medium uppercase tracking-[0.16em] text-cream/90 sm:text-[9px] sm:tracking-[0.2em]">
        <span className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[72%] -translate-x-1/2 items-center justify-between text-gold/50 sm:flex">
          <span aria-hidden className="h-px w-24 bg-gradient-to-r from-transparent to-gold/40" />
          <span aria-hidden className="h-px w-24 bg-gradient-to-l from-transparent to-gold/40" />
        </span>
        <span className="relative inline-flex items-center gap-2">
          {seasonal && <Sparkles className="h-3 w-3 text-gold" strokeWidth={1.4} />}
          {announcement}
          {seasonal && <Sparkles className="hidden h-3 w-3 text-gold sm:block" strokeWidth={1.4} />}
        </span>
      </div>

      <div className="border-b border-gold/20 bg-ivory/95 shadow-[0_10px_40px_-32px_rgba(74,36,23,.55)] backdrop-blur-xl">
        <div className="container-site">
          <div className="flex h-[76px] items-center justify-between gap-3 sm:gap-4 xl:h-[96px]">
            <div className="flex items-center gap-1 xl:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="inline-flex h-10 w-10 items-center justify-center text-ink transition hover:text-rose-ink"
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="hidden xl:block xl:w-[290px]">
              <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="md" />
            </div>
            <div className="xl:hidden">
              <span className="block sm:hidden">
                <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="sm" />
              </span>
              <span className="hidden sm:block">
                <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="md" />
              </span>
            </div>

            <nav aria-label="Primary" className="hidden items-center gap-6 xl:flex">
              <Link href="/" className={cn(navLink, 'hover-underline', pathname === '/' && 'text-rose-ink')}>
                Home
              </Link>
              <div className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
                <Link
                  href="/shop"
                  className={cn(
                    navLink,
                    'hover-underline flex items-center gap-1.5 py-10',
                    pathname.startsWith('/shop') || pathname.startsWith('/product') ? 'text-rose-ink' : '',
                  )}
                >
                  Shop
                  <ChevronDown className={cn('h-3 w-3 transition', shopOpen && 'rotate-180')} />
                </Link>
                {shopOpen && (
                  <div className="absolute left-1/2 top-full w-[720px] -translate-x-1/2 animate-fade-in border border-gold/25 bg-ivory p-6 shadow-lift">
                    <div className="grid grid-cols-[1fr_1fr_240px] gap-8">
                      <div className="col-span-2 grid grid-cols-2 gap-x-8 gap-y-0.5">
                        {categories.map((category) => (
                          <Link
                            key={category.slug}
                            href={`/shop?category=${category.slug}`}
                            className="border-b border-line/70 py-2.5 text-[13px] text-ink-soft transition hover:text-rose-ink"
                          >
                            {category.name}
                          </Link>
                        ))}
                      </div>
                      <Link href={seasonal ? '/shop?sort=featured' : '/shop?sort=new'} className="group relative block overflow-hidden bg-blush">
                        <Image
                          src="/images/pink-gift.jpg"
                          alt="A Bubble & Bloom gift, wrapped by hand"
                          fill
                          sizes="240px"
                          className="object-cover transition duration-700 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-chocolate/80 via-chocolate/10 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 p-4">
                          <span className="block text-[8px] uppercase tracking-[0.24em] text-gold-soft">
                            {seasonal ? 'The Christmas edit' : 'New to the studio'}
                          </span>
                          <span className="mt-1 block font-serif text-lg text-white">
                            {seasonal ? 'Gifts wrapped in gold' : 'Just arrived'}
                          </span>
                        </span>
                      </Link>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-gold/20 pt-3">
                      <p className="text-[9px] uppercase tracking-label text-muted">Gifting, thoughtfully made</p>
                      <Link href="/shop" className="text-[9px] font-medium uppercase tracking-label text-rose-ink hover:text-ink">
                        View all gifts →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              {seasonal && (
                <Link href="/#christmas" className="group flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-label text-rose-ink">
                  <Sparkles className="h-3 w-3 text-gold transition group-hover:rotate-12" strokeWidth={1.5} />
                  Christmas
                </Link>
              )}
              <Link href="/about" className={cn(navLink, 'hover-underline', pathname === '/about' && 'text-rose-ink')}>
                Our story
              </Link>
              <Link href="/shop?category=corporate-gifts" className={cn(navLink, 'hover-underline')}>
                Corporate
              </Link>
              <Link href="/contact" className={cn(navLink, 'hover-underline', pathname === '/contact' && 'text-rose-ink')}>
                Contact
              </Link>
            </nav>

            <div className="flex items-center justify-end gap-0.5 sm:gap-1 xl:w-[290px]">
              <button
                type="button"
                onClick={() => setSearchOpen((open) => !open)}
                aria-label="Search gifts"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-blush hover:text-rose-ink"
              >
                {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />}
              </button>
              <Link
                href={customerName ? '/account' : '/account/login'}
                aria-label={customerName ? 'Your account' : 'Sign in'}
                className="hidden h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-blush hover:text-rose-ink sm:inline-flex"
              >
                <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open cart with ${count} items`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-blush hover:text-rose-ink"
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
                {hydrated && count > 0 && (
                  <span className="absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-ink px-1 text-[9px] font-medium text-white ring-2 ring-ivory">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="absolute inset-x-0 top-full animate-fade-in border-b border-gold/25 bg-ivory shadow-soft">
          <form onSubmit={submitSearch} className="container-site py-7">
            <div className="flex items-center gap-4 border-b border-line-strong pb-4">
              <Search className="h-5 w-5 shrink-0 text-gold" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search gifts, flowers, balloons…"
                className="w-full border-0 bg-transparent text-xl text-ink outline-none placeholder:text-muted/60"
                aria-label="Search gifts"
              />
              <button type="submit" className="btn btn-primary btn-sm shrink-0">
                Search
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[9px] uppercase tracking-label text-muted">Popular</span>
              {['Balloons', 'Birthday', 'Anniversary', 'Corporate', 'Gift boxes'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    router.push(`/shop?q=${encodeURIComponent(term)}`);
                  }}
                  className="border border-line bg-paper px-3 py-1.5 text-[10px] text-ink-soft transition hover:border-gold hover:text-rose-ink"
                >
                  {term}
                </button>
              ))}
            </div>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-chocolate/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[88%] max-w-sm overflow-y-auto bg-ivory px-6 py-5 animate-slide-in">
            <div className="flex items-center justify-between">
              <Logo brandName={brandName} tagline={tagline} logoUrl={logoUrl} size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {seasonal && (
              <div className="mt-6 border border-gold/30 bg-blush/50 px-4 py-3">
                <p className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-label text-gold-ink">
                  <Sparkles className="h-3 w-3" /> {seasonalGreeting}
                </p>
                <Link href="/#christmas" onClick={() => setMobileOpen(false)} className="mt-1.5 block font-serif text-lg leading-snug text-ink">
                  Shop the Christmas edit →
                </Link>
              </div>
            )}

            <nav aria-label="Mobile" className="mt-7 flex flex-col">
              {[
                { href: '/', label: 'Home' },
                { href: '/shop', label: 'Shop all gifts' },
                { href: '/about', label: 'Our story' },
                { href: '/shop?category=corporate-gifts', label: 'Corporate gifting' },
                { href: '/contact', label: 'Contact' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border-b border-line py-3.5 font-serif text-[24px] text-ink transition hover:text-rose-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <p className="eyebrow mt-8">Collections</p>
            <div className="mt-3 grid grid-cols-2 gap-x-4">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  className="border-b border-line/70 py-2.5 text-[12px] leading-snug text-ink-soft"
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-2">
              <Link href={customerName ? '/account' : '/account/login'} className="btn btn-sm">
                {customerName ? 'My account' : 'Sign in'}
              </Link>
              <Link href="/cart" className="btn btn-primary btn-sm">
                View cart
              </Link>
            </div>
            <p className="mt-5 text-center text-[9px] uppercase tracking-label text-muted">
              Hand-delivered across Sri Lanka
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
