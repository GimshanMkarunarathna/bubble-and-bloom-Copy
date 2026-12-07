import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Clock3,
  FileText,
  MessageSquare,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { requireAdmin } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { formatDate, formatDateTime } from '@/lib/utils';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';
import { MarkMessagesRead } from '@/components/admin/MarkMessagesRead';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const settings = await getSettings();
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const [totalOrders, pending, revenueAgg, paidAgg, customers, products, lowStock, recentOrders, chartOrders, messages] =
    await Promise.all([
      prisma.order.count({ where: { status: { not: 'CANCELLED' } } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.aggregate({ where: { status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.order.aggregate({ where: { paymentStatus: 'PAID', status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: settings.lowStockThreshold } },
        orderBy: { stock: 'asc' },
        take: 5,
      }),
      prisma.order.findMany({
        include: { items: { take: 1 } },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: since }, status: { not: 'CANCELLED' } },
        select: { createdAt: true, total: true },
      }),
      prisma.notification.findMany({
        where: { userId: admin.id, type: 'CONTACT_MESSAGE' },
        orderBy: { createdAt: 'desc' },
        take: 4,
      }),
    ]);

  const days = Array.from({ length: 14 }).map((_, index) => {
    const date = new Date(since);
    date.setDate(since.getDate() + index);
    const key = date.toISOString().slice(0, 10);
    const dayOrders = chartOrders.filter((order) => order.createdAt.toISOString().slice(0, 10) === key);
    return {
      key,
      label: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date),
      short: new Intl.DateTimeFormat('en-GB', { weekday: 'narrow' }).format(date),
      total: dayOrders.reduce((sum, order) => sum + order.total, 0),
      count: dayOrders.length,
    };
  });
  const maxTotal = Math.max(...days.map((day) => day.total), 1);
  const revenue = revenueAgg._sum.total || 0;
  const paid = paidAgg._sum.total || 0;
  const outstanding = Math.max(0, revenue - paid);

  const stats = [
    { label: 'Total revenue', value: formatLKR(revenue), icon: TrendingUp, note: `${formatLKR(outstanding)} outstanding`, href: '/admin/invoices' },
    { label: 'Orders', value: String(totalOrders), icon: ShoppingBag, note: `${pending} awaiting confirmation`, href: '/admin/orders' },
    { label: 'Customers', value: String(customers), icon: Users, note: 'Registered & guest profiles', href: '/admin/customers' },
    { label: 'Active products', value: String(products), icon: Package, note: `${lowStock.length} low in stock`, href: '/admin/products' },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Overview</p>
          <h1 className="admin-heading mt-2">Good morning, {admin.name.split(' ')[0]}.</h1>
          <p className="mt-1 text-[12px] text-muted">Here is how the studio is blooming today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/invoices/new" className="btn btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" /> Create invoice
          </Link>
          <Link href="/admin/products/new" className="btn btn-ghost btn-sm">
            <Plus className="h-3.5 w-3.5" /> Add product
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group border border-line bg-paper p-5 transition hover:border-line-strong hover:shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[9px] font-medium uppercase tracking-label text-muted">{stat.label}</p>
                <p className="mt-3 font-serif text-[30px] leading-none">{stat.value}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-gold-ink transition group-hover:bg-blush">
                <stat.icon className="h-4 w-4" strokeWidth={1.4} />
              </span>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted">
              <ArrowUpRight className="h-3 w-3 text-gold" /> {stat.note}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_0.55fr]">
        <section className="border border-line bg-paper p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[10px] font-medium uppercase tracking-label">Revenue · last 14 days</h2>
              <p className="mt-1 text-[11px] text-muted">Confirmed, preparing and completed orders</p>
            </div>
            <p className="font-serif text-2xl">{formatLKR(days.reduce((sum, day) => sum + day.total, 0))}</p>
          </div>
          <div className="mt-7 flex h-44 items-end gap-1.5 sm:gap-2">
            {days.map((day) => (
              <div key={day.key} className="group relative flex h-full flex-1 flex-col justify-end">
                <div
                  className="w-full min-h-[2px] bg-rose/30 transition group-hover:bg-rose"
                  style={{ height: `${Math.max(3, (day.total / maxTotal) * 100)}%` }}
                  title={`${day.label}: ${formatLKR(day.total)} · ${day.count} orders`}
                />
                <span className="mt-2 text-center text-[7px] uppercase tracking-label text-muted">{day.short}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Needs attention</h2>
            <Link href="/admin/orders?status=PENDING" className="text-[9px] uppercase tracking-label text-rose-ink">View</Link>
          </div>
          <div className="mt-4 space-y-3">
            <Link href="/admin/orders?status=PENDING" className="flex items-center justify-between border-b border-line pb-3 text-[12px] hover:text-rose-ink">
              <span className="flex items-center gap-2"><Clock3 className="h-3.5 w-3.5 text-amber-600" /> Pending orders</span>
              <span className="font-medium">{pending}</span>
            </Link>
            <Link href="/admin/inventory" className="flex items-center justify-between border-b border-line pb-3 text-[12px] hover:text-rose-ink">
              <span className="flex items-center gap-2"><Boxes className="h-3.5 w-3.5 text-rose-ink" /> Low stock items</span>
              <span className="font-medium">{lowStock.length}</span>
            </Link>
            <Link href="/admin/invoices" className="flex items-center justify-between border-b border-line pb-3 text-[12px] hover:text-rose-ink">
              <span className="flex items-center gap-2"><FileText className="h-3.5 w-3.5 text-gold" /> Outstanding balance</span>
              <span className="font-medium">{formatLKR(outstanding)}</span>
            </Link>
            <Link href="/admin#messages" className="flex items-center justify-between text-[12px] hover:text-rose-ink">
              <span className="flex items-center gap-2"><MessageSquare className="h-3.5 w-3.5 text-sky-700" /> New enquiries</span>
              <span className="font-medium">{messages.filter((message) => !message.isRead).length}</span>
            </Link>
          </div>
          <Link href="/admin/invoices/new" className="btn btn-ghost btn-sm mt-5 w-full">
            Create a manual bill
          </Link>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_0.55fr]">
        <section className="overflow-hidden border border-line bg-paper">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Recent orders</h2>
            <Link href="/admin/orders" className="text-[9px] uppercase tracking-label text-rose-ink">All orders →</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-luxe">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th className="text-right">Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <p className="text-[11px] font-medium">{order.orderNumber}</p>
                        <p className="text-[9px] text-muted">{formatDate(order.createdAt)}</p>
                      </td>
                      <td>
                        <p className="text-[11px]">{order.customerName}</p>
                        <p className="text-[9px] text-muted">{order.items[0]?.name || '—'}</p>
                      </td>
                      <td><OrderStatusBadge status={order.status} /></td>
                      <td><PaymentStatusBadge status={order.paymentStatus} /></td>
                      <td className="text-right text-[11px] font-medium">{formatLKR(order.total)}</td>
                      <td className="text-right">
                        <Link href={`/admin/orders/${order.id}`} className="text-[9px] uppercase tracking-label text-rose-ink">Open</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="border border-line bg-paper p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-medium uppercase tracking-label">Low stock</h2>
              <Link href="/admin/inventory" className="text-[9px] uppercase tracking-label text-rose-ink">Manage</Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="mt-4 text-[12px] text-muted">Everything is comfortably in stock.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {lowStock.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link href={`/admin/products/${product.id}`} className="min-w-0 text-[11px] hover:text-rose-ink">
                      <span className="block truncate">{product.name}</span>
                    </Link>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] ${product.stock === 0 ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>
                      {product.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border border-line bg-paper p-5" id="messages">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-medium uppercase tracking-label">Studio enquiries</h2>
              <div className="flex items-center gap-3">
                <MarkMessagesRead count={messages.filter((message) => !message.isRead).length} />
                <MessageSquare className="h-3.5 w-3.5 text-gold" />
              </div>
            </div>
            {messages.length === 0 ? (
              <p className="mt-4 text-[12px] text-muted">No enquiries yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {messages.map((message) => (
                  <li key={message.id} className="border-b border-line/70 pb-3 last:border-0 last:pb-0">
                    <p className="text-[11px] font-medium">{message.title}</p>
                    <p className="mt-1 line-clamp-2 whitespace-pre-line text-[10px] leading-relaxed text-muted">{message.message}</p>
                    <p className="mt-1 text-[8px] text-muted/60">{formatDateTime(message.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { href: '/admin/products/new', label: 'Add a product', note: 'Grow the collection', icon: Package },
          { href: '/admin/categories', label: 'Curate categories', note: 'Organise the shop', icon: Boxes },
          { href: '/admin/settings', label: 'Studio settings', note: 'Logo, delivery & payments', icon: ArrowRight },
        ].map((action) => (
          <Link key={action.href} href={action.href} className="group flex items-center justify-between border border-line bg-paper px-5 py-4 transition hover:border-ink">
            <div className="flex items-center gap-3">
              <action.icon className="h-4 w-4 text-gold" />
              <div>
                <p className="text-[11px] font-medium">{action.label}</p>
                <p className="text-[9px] text-muted">{action.note}</p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
          </Link>
        ))}
      </div>
    </div>
  );
}
