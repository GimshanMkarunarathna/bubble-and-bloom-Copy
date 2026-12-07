import Link from 'next/link';
import { ArrowRight, Bell, MapPin, Package, Sparkles } from 'lucide-react';
import { requireCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatLKR } from '@/lib/money';
import { formatDate, formatDateTime } from '@/lib/utils';
import { ORDER_STATUS_LABEL } from '@/lib/constants';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export default async function AccountOverviewPage() {
  const customer = await requireCustomer();
  const [orders, totalOrders, delivered, active, notifications, addressCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId: customer.id },
      include: { items: { take: 1 } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    prisma.order.count({ where: { userId: customer.id } }),
    prisma.order.count({ where: { userId: customer.id, status: 'DELIVERED' } }),
    prisma.order.count({ where: { userId: customer.id, status: { in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'DISPATCHED'] } } }),
    prisma.notification.findMany({ where: { userId: customer.id }, orderBy: { createdAt: 'desc' }, take: 3 }),
    prisma.address.count({ where: { userId: customer.id } }),
  ]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: 'Orders', value: totalOrders, icon: Package },
          { label: 'In progress', value: active, icon: Sparkles },
          { label: 'Delivered', value: delivered, icon: MapPin },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-paper p-3.5 sm:p-5">
            <stat.icon className="h-4 w-4 text-gold" strokeWidth={1.4} />
            <p className="mt-3 font-serif text-2xl sm:text-3xl">{stat.value}</p>
            <p className="mt-1 text-[8px] uppercase tracking-label text-muted sm:text-[9px]">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="border border-line bg-paper">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[10px] font-medium uppercase tracking-label">Recent orders</h2>
          <Link href="/account/orders" className="text-[9px] uppercase tracking-label text-rose-ink">View all →</Link>
        </div>
        {orders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Package className="h-7 w-7" />}
              title="No orders yet"
              description="When you place an order, it will appear here with tracking and delivery updates."
              action={{ label: 'Find a gift', href: '/shop' }}
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {orders.map((order) => (
              <Link key={order.id} href={`/order/${order.publicToken}`} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-cream/60 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[12px] font-medium">{order.orderNumber}</p>
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted">
                    {formatDate(order.createdAt)} · {order.items[0]?.name || 'Gift order'}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">{formatLKR(order.total)}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <section className="border border-line bg-paper p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Notifications</h2>
            <Link href="/account/notifications" className="text-[9px] uppercase tracking-label text-rose-ink">View all</Link>
          </div>
          {notifications.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-[12px] text-muted"><Bell className="h-3.5 w-3.5" /> You are all caught up.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {notifications.map((notification) => (
                <li key={notification.id} className="border-b border-line/60 pb-3 last:border-0 last:pb-0">
                  <p className="text-[12px] font-medium">{notification.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted">{notification.message}</p>
                  <p className="mt-1 text-[9px] text-muted/70">{formatDateTime(notification.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-line bg-paper p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Delivery addresses</h2>
            <Link href="/account/addresses" className="text-[9px] uppercase tracking-label text-rose-ink">Manage</Link>
          </div>
          <p className="mt-4 font-serif text-3xl">{addressCount}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            {addressCount === 0
              ? 'Add an address to make your next checkout quicker.'
              : `Saved ${addressCount === 1 ? 'address' : 'addresses'} ready for your next gift.`}
          </p>
          <Link href="/account/addresses" className="link-underline mt-4 inline-block">Manage addresses</Link>
        </section>
      </div>
    </div>
  );
}
