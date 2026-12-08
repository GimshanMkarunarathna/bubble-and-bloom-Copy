'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Bell,
  Boxes,
  ChevronRight,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrandSeal } from '@/components/ui/Logo';

const links = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: 'pending' },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/inventory', label: 'Inventory', icon: Boxes, badge: 'lowStock' },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/invoices', label: 'Billing & invoices', icon: FileText },
  { href: '/admin/images', label: 'Website Content & Image Manager', icon: Images },
  { href: '/admin/settings', label: 'Studio settings', icon: Settings },
];

export function AdminShell({
  adminName,
  brandName,
  logoUrl,
  pending,
  lowStock,
  contacts,
  children,
}: {
  adminName: string;
  brandName: string;
  logoUrl: string;
  pending: number;
  lowStock: number;
  contacts: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function signOut() {
    setSigningOut(true);
    setSignOutError('');
    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error('Could not sign out. Please refresh and try again.');
      window.location.assign('/admin/login');
    } catch (error) {
      setSigningOut(false);
      setSignOutError(error instanceof Error ? error.message : 'Could not sign out.');
    }
  }

  const nav = (
    <nav aria-label="Admin" className="mt-8 flex flex-1 flex-col gap-0.5">
      {links.map((link) => {
        const active = link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);
        const count = link.badge === 'pending' ? pending : link.badge === 'lowStock' ? lowStock : 0;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'group flex items-center gap-3 border-l-2 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition',
              active
                ? 'border-gold bg-white/5 text-white'
                : 'border-transparent text-cream/50 hover:bg-white/5 hover:text-cream',
            )}
          >
            <link.icon className={cn('h-4 w-4', active ? 'text-gold' : 'text-cream/40 group-hover:text-gold')} strokeWidth={1.5} />
            <span className="flex-1">{link.label}</span>
            {count > 0 && (
              <span className={cn('flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[9px]', link.badge === 'lowStock' ? 'bg-amber-400/20 text-amber-200' : 'bg-rose text-white')}>
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f6f1eb]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-ink px-0 py-6 lg:flex">
        <div className="px-6">
          <div className="flex items-center gap-2.5">
            <BrandSeal size="sm" priority alt="" src={logoUrl || undefined} className="border-gold/60 bg-ivory" />
            <div className="min-w-0">
              <p className="whitespace-nowrap font-serif text-[12px] uppercase leading-tight tracking-[0.1em] text-white">{brandName}</p>
              <p className="mt-1 text-[7px] uppercase tracking-[0.26em] text-gold">Studio admin</p>
            </div>
          </div>
        </div>
        {nav}
        <div className="mx-4 border-t border-white/10 px-2 pt-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose/20 text-[10px] uppercase text-rose">
              {adminName.slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] text-cream">{adminName}</p>
              <p className="text-[8px] uppercase tracking-label text-cream/35">Administrator</p>
            </div>
          </div>
          <div className="mt-3 grid gap-1">
            <Link href="/" target="_blank" className="flex items-center gap-2 px-1 py-1.5 text-[9px] uppercase tracking-label text-cream/40 hover:text-cream">
              View storefront <ChevronRight className="h-3 w-3" />
            </Link>
            <button type="button" onClick={signOut} disabled={signingOut} className="flex items-center gap-2 px-1 py-1.5 text-left text-[9px] uppercase tracking-label text-cream/40 hover:text-rose">
              <LogOut className="h-3 w-3" /> {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
            {signOutError && <p className="px-1 text-[9px] leading-relaxed text-rose">{signOutError}</p>}
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur lg:ml-[248px] lg:px-8">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setOpen(true)} className="inline-flex h-9 w-9 items-center justify-center border border-line lg:hidden" aria-label="Open admin menu">
            <Menu className="h-4 w-4" />
          </button>
          <span className="flex items-center gap-2 sm:hidden">
            <BrandSeal size="sm" alt="" src={logoUrl || undefined} className="border-gold/60 bg-ivory" />
            <span className="whitespace-nowrap font-serif text-[10px] uppercase tracking-[0.08em] text-ink">{brandName}</span>
          </span>
          <div className="hidden sm:block">
            <p className="text-[9px] uppercase tracking-label text-muted">Studio workspace</p>
            <p className="text-[12px] text-ink">
              {new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin#messages" className="relative inline-flex h-9 w-9 items-center justify-center border border-line text-muted hover:text-ink" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            {contacts > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-ink" />}
          </Link>
          <Link href="/admin/invoices/new" className="btn btn-primary btn-sm hidden sm:inline-flex">
            New invoice
          </Link>
          <Link href="/admin/orders?status=PENDING" className="relative inline-flex h-9 w-9 items-center justify-center border border-line text-muted hover:text-ink sm:hidden" aria-label="Pending orders">
            <ShoppingBag className="h-4 w-4" />
            {pending > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-ink px-1 text-[8px] text-white">{pending}</span>}
          </Link>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-[270px] flex-col bg-ink px-0 py-6">
            <div className="flex items-start justify-between px-6">
              <div className="flex items-center gap-2.5">
                <BrandSeal size="sm" alt="" src={logoUrl || undefined} className="border-gold/60 bg-ivory" />
                <div>
                  <p className="whitespace-nowrap font-serif text-[13px] uppercase leading-tight tracking-[0.1em] text-white">{brandName}</p>
                  <p className="mt-1 text-[7px] uppercase tracking-[0.26em] text-gold">Studio admin</p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="text-cream/60" aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            {nav}
            <button type="button" onClick={signOut} className="mx-6 mt-4 flex items-center gap-2 border-t border-white/10 pt-4 text-[10px] uppercase tracking-label text-cream/40">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      )}

      <main className="px-4 py-6 sm:px-6 lg:ml-[248px] lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
