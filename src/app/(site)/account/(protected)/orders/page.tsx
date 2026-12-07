import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import { requireCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatLKR } from '@/lib/money';
import { formatDate } from '@/lib/utils';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export default async function AccountOrdersPage() {
  const customer = await requireCustomer();
  const orders = await prisma.order.findMany({
    where: { userId: customer.id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <div className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl">Your orders</h2>
          <p className="mt-1 text-[12px] text-muted">Every gift, tracked from our studio to the door.</p>
        </div>
        <p className="text-[10px] uppercase tracking-label text-muted">{orders.length} orders</p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="No orders yet"
          description="Your gifting history will appear here. Begin with something thoughtful."
          action={{ label: 'Explore gifts', href: '/shop' }}
          className="mt-8"
        />
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="border border-line bg-paper">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-[11px] font-medium">{order.orderNumber}</p>
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
                <p className="text-[10px] text-muted">{formatDate(order.createdAt)}</p>
              </div>
              <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p>
                  <p className="mt-1 text-[11px] text-muted">For {order.recipientName} · {order.city}</p>
                </div>
                <div className="flex items-center gap-5">
                  <span className="font-medium">{formatLKR(order.total)}</span>
                  <Link href={`/order/${order.publicToken}`} className="btn btn-ghost btn-sm">
                    Track <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
