import Link from 'next/link';
import { Search, ShoppingBag } from 'lucide-react';
import type { OrderStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { formatDate } from '@/lib/utils';
import { ORDER_STATUS_LABEL } from '@/lib/constants';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];
const PAYMENT_STATUSES = ['UNPAID', 'PARTIAL', 'PAID', 'REFUNDED'] as const;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; payment?: string }>;
}) {
  await requireAdmin();
  const { q, status, payment } = await searchParams;
  const where: Prisma.OrderWhereInput = {
    ...(status && STATUSES.includes(status as OrderStatus) ? { status: status as OrderStatus } : {}),
    ...(payment && (PAYMENT_STATUSES as readonly string[]).includes(payment)
      ? { paymentStatus: payment as (typeof PAYMENT_STATUSES)[number] }
      : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: 'insensitive' } },
            { customerName: { contains: q, mode: 'insensitive' } },
            { customerPhone: { contains: q } },
            { recipientName: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [orders, counts, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: { take: 1 }, invoices: { select: { id: true, invoiceNumber: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.groupBy({ by: ['status'], _count: true }),
    prisma.order.count({ where }),
  ]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Fulfilment</p>
          <h1 className="admin-heading mt-2">Orders</h1>
          <p className="mt-1 text-[12px] text-muted">{total} orders matching the current view.</p>
        </div>
        <Link href="/admin/invoices/new" className="btn btn-ghost btn-sm">Create manual invoice</Link>
      </div>

      <div className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
        <Link
          href="/admin/orders"
          className={cn('shrink-0 border px-3 py-2 text-[9px] uppercase tracking-label', !status ? 'border-ink bg-ink text-white' : 'border-line bg-paper text-muted hover:border-ink')}
        >
          All
        </Link>
        {STATUSES.map((entry) => {
          const count = counts.find((item) => item.status === entry)?._count || 0;
          return (
            <Link
              key={entry}
              href={`/admin/orders?status=${entry}`}
              className={cn('shrink-0 border px-3 py-2 text-[9px] uppercase tracking-label', status === entry ? 'border-ink bg-ink text-white' : 'border-line bg-paper text-muted hover:border-ink')}
            >
              {ORDER_STATUS_LABEL[entry]} {count > 0 && <span className="ml-1 opacity-70">{count}</span>}
            </Link>
          );
        })}
      </div>

      <form className="mt-4 flex flex-col gap-2 border border-line bg-paper p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search order number, customer, phone…" className="input h-9 py-1.5 pl-9 text-xs" />
        </div>
        <select name="payment" defaultValue={payment || ''} className="select h-9 py-1.5 text-xs sm:w-44">
          <option value="">Any payment</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PARTIAL">Partial</option>
          <option value="PAID">Paid</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        {status && <input type="hidden" name="status" value={status} />}
        <button type="submit" className="btn btn-ghost btn-sm h-9">Search</button>
        {(q || payment || status) && <Link href="/admin/orders" className="self-center text-[9px] uppercase tracking-label text-rose-ink">Clear</Link>}
      </form>

      <div className="mt-4 overflow-hidden border border-line bg-paper">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <ShoppingBag className="h-7 w-7 text-gold" />
            <p className="mt-4 font-serif text-2xl">No orders found</p>
            <p className="mt-1 text-sm text-muted">Try another status or search term.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-luxe min-w-[900px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Recipient / city</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="text-right">Total</th>
                  <th>Invoice</th>
                  <th className="text-right">Open</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/admin/orders/${order.id}`} className="text-[11px] font-medium hover:text-rose-ink">{order.orderNumber}</Link>
                      <p className="hidden text-[9px] text-muted sm:block">{formatDate(order.createdAt)}</p>
                      <p className="mt-1 whitespace-nowrap text-[9px] font-medium uppercase tracking-label text-rose-ink sm:hidden">
                        {ORDER_STATUS_LABEL[order.status]} <span className="text-muted">·</span>{' '}
                        <span className="text-ink">{formatLKR(order.total)}</span>
                      </p>
                    </td>
                    <td>
                      <p className="text-[11px]">{order.customerName}</p>
                      <p className="text-[9px] text-muted">{order.customerPhone}</p>
                    </td>
                    <td>
                      <p className="text-[11px]">{order.recipientName}</p>
                      <p className="text-[9px] text-muted">{order.city}</p>
                    </td>
                    <td><OrderStatusBadge status={order.status} /></td>
                    <td><PaymentStatusBadge status={order.paymentStatus} /></td>
                    <td className="text-right text-[11px] font-medium">{formatLKR(order.total)}</td>
                    <td>
                      {order.invoices[0] ? (
                        <Link href={`/admin/invoices/${order.invoices[0].id}`} className="text-[9px] uppercase tracking-label text-rose-ink">
                          {order.invoices[0].invoiceNumber}
                        </Link>
                      ) : (
                        <Link href={`/admin/invoices/new?order=${order.id}`} className="text-[9px] uppercase tracking-label text-muted hover:text-rose-ink">Create</Link>
                      )}
                    </td>
                    <td className="text-right">
                      <Link href={`/admin/orders/${order.id}`} className="text-[9px] uppercase tracking-label text-rose-ink">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
