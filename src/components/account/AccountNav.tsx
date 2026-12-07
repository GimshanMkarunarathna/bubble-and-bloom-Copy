'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Bell, LayoutDashboard, LogOut, MapPin, Package, UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { href: '/account', label: 'Overview', icon: LayoutDashboard },
  { href: '/account/orders', label: 'Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/profile', label: 'Profile', icon: UserRound },
  { href: '/account/notifications', label: 'Notifications', icon: Bell },
];

export function AccountNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <nav aria-label="Account" className="flex flex-wrap gap-x-1 gap-y-0 border-b border-line lg:flex-col lg:flex-nowrap lg:gap-0 lg:overflow-visible lg:border-0">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex shrink-0 items-center gap-2.5 border-b-2 px-3.5 py-3.5 text-[10px] font-medium uppercase tracking-label transition sm:px-4 lg:border-b-0 lg:border-l-2 lg:px-4',
              active
                ? 'border-rose-ink text-rose-ink'
                : 'border-transparent text-muted hover:text-ink',
            )}
          >
            <link.icon className="h-3.5 w-3.5" />
            {link.label}
            {link.href === '/account/notifications' && unread > 0 && (
              <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-ink px-1 text-[8px] text-white">
                {unread}
              </span>
            )}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={signOut}
        disabled={signingOut}
        className="flex shrink-0 items-center gap-2.5 px-4 py-3.5 text-[10px] font-medium uppercase tracking-label text-muted transition hover:text-rose-ink lg:mt-2 lg:border-t lg:border-line"
      >
        <LogOut className="h-3.5 w-3.5" /> {signingOut ? 'Signing out…' : 'Sign out'}
      </button>
    </nav>
  );
}
