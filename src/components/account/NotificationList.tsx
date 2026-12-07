'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Check, Loader2 } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

type Notification = {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  orderToken: string | null;
};

export function NotificationList({ initial }: { initial: Notification[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [loading, setLoading] = useState(false);

  async function markAll() {
    setLoading(true);
    await fetch('/api/account/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    setItems((current) => current.map((entry) => ({ ...entry, isRead: true })));
    setLoading(false);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center border border-dashed border-line-strong bg-paper px-6 py-14 text-center">
        <Bell className="h-7 w-7 text-gold" />
        <p className="mt-4 font-serif text-2xl">No notifications</p>
        <p className="mt-1 text-sm text-muted">Order updates and studio notes will appear here.</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex justify-end">
        <button type="button" onClick={markAll} disabled={loading || items.every((item) => item.isRead)} className="btn btn-ghost btn-sm">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Mark all as read
        </button>
      </div>
      <div className="mt-3 divide-y divide-line border border-line bg-paper">
        {items.map((item) => (
          <div key={item.id} className={`flex gap-4 px-5 py-4 ${item.isRead ? '' : 'bg-cream/50'}`}>
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.isRead ? 'bg-line-strong' : 'bg-rose-ink'}`} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12px] font-medium">{item.title}</p>
                <p className="text-[9px] text-muted">{formatDateTime(item.createdAt)}</p>
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">{item.message}</p>
              {item.orderToken && (
                <Link href={`/order/${item.orderToken}`} className="mt-2 inline-block text-[9px] font-medium uppercase tracking-label text-rose-ink">
                  View order →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
