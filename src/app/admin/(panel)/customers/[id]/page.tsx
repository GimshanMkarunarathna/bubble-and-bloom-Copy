import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileText, Mail, MapPin, MessageCircle, Phone, ShoppingBag, UserRound } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { formatDate, initials } from '@/lib/utils';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';
import { CustomerEditForm } from '@/components/admin/CustomerForms';

export const dynamic = 'force-dynamic';

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const customer = await prisma.user.findUnique({
    where: { id },
    include: {
      addresses: { orderBy: { isDefault: 'desc' } },
      orders: { include: { items: { take: 1 } }, orderBy: { createdAt: 'desc' } },
      invoices: { orderBy: { issuedAt: 'desc' }, take: 8 },
    },
  });
  if (!customer || customer.role !== 'CUSTOMER') notFound();

  const activeOrders = customer.orders.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status));
  const spend = customer.orders.filter((order) => order.status !== 'CANCELLED').reduce((sum, order) => sum + order.total, 0);
  const paid = customer.orders.filter((order) => order.paymentStatus === 'PAID' && order.status !== 'CANCELLED').reduce((sum, order) => sum + order.total, 0);

  return (
    <div>
      <Link href="/admin/customers" className="text-[9px] uppercase tracking-label text-muted hover:text-rose-ink">← Customers</Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blush font-serif text-xl text-rose-ink">{initials(customer.name)}</span>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Customer profile</p>
            <h1 className="admin-heading mt-1">{customer.name}</h1>
            <p className="mt-0.5 text-[11px] text-muted">Customer since {formatDate(customer.createdAt)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="badge">{customer.passwordHash ? 'Registered account' : 'Guest profile'}</span>
          <Link href={`/admin/invoices/new?customer=${customer.id}`} className="btn btn-ghost btn-sm">
            <FileText className="h-3.5 w-3.5" /> New invoice
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total orders', value: String(customer.orders.length) },
          { label: 'Active orders', value: String(activeOrders.length) },
          { label: 'Lifetime value', value: formatLKR(spend) },
          { label: 'Paid to date', value: formatLKR(paid) },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-paper p-4">
            <p className="text-[9px] uppercase tracking-label text-muted">{stat.label}</p>
            <p className="mt-2 font-serif text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="overflow-hidden border border-line bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-[10px] font-medium uppercase tracking-label">Orders</h2>
              <Link href={`/admin/orders?q=${encodeURIComponent(customer.name)}`} className="text-[9px] uppercase tracking-label text-rose-ink">Filter all orders</Link>
            </div>
            {customer.orders.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted">No orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-luxe min-w-[620px]">
                  <thead>
                    <tr><th>Order</th><th>Date</th><th>Status</th><th>Payment</th><th className="text-right">Total</th><th /></tr>
                  </thead>
                  <tbody>
                    {customer.orders.map((order) => (
                      <tr key={order.id}>
                        <td><Link href={`/admin/orders/${order.id}`} className="text-[11px] font-medium hover:text-rose-ink">{order.orderNumber}</Link></td>
                        <td className="text-[10px] text-muted">{formatDate(order.createdAt)}</td>
                        <td><OrderStatusBadge status={order.status} /></td>
                        <td><PaymentStatusBadge status={order.paymentStatus} /></td>
                        <td className="text-right text-[11px]">{formatLKR(order.total)}</td>
                        <td className="text-right"><Link href={`/admin/orders/${order.id}`} className="text-[9px] uppercase tracking-label text-rose-ink">View</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="border border-line bg-paper p-5">
              <div className="flex items-center gap-2 text-gold-ink">
                <MapPin className="h-4 w-4" />
                <h2 className="text-[10px] font-medium uppercase tracking-label">Addresses</h2>
              </div>
              {customer.addresses.length === 0 ? (
                <p className="mt-3 text-[11px] text-muted">No saved addresses.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {customer.addresses.map((address) => (
                    <li key={address.id} className="border-b border-line pb-3 text-[11px] leading-relaxed text-ink-soft last:border-0 last:pb-0">
                      <span className="text-[9px] uppercase tracking-label text-muted">{address.label}{address.isDefault ? ' · Default' : ''}</span>
                      <p className="mt-1">{address.line1}{address.line2 && `, ${address.line2}`}</p>
                      <p>{address.city}{address.district && `, ${address.district}`}</p>
                      <p className="text-muted">{address.phone}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="border border-line bg-paper p-5">
              <div className="flex items-center gap-2 text-gold-ink">
                <FileText className="h-4 w-4" />
                <h2 className="text-[10px] font-medium uppercase tracking-label">Invoices</h2>
              </div>
              {customer.invoices.length === 0 ? (
                <p className="mt-3 text-[11px] text-muted">No invoices issued.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {customer.invoices.map((invoice) => (
                    <li key={invoice.id} className="flex items-center justify-between gap-3 py-2.5">
                      <Link href={`/admin/invoices/${invoice.id}`} className="text-[10px] hover:text-rose-ink">{invoice.invoiceNumber}</Link>
                      <span className="text-[10px]">{formatLKR(invoice.total)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>

        <aside className="space-y-5">
          <section className="border border-line bg-paper p-5">
            <div className="flex items-center gap-2 text-gold-ink">
              <UserRound className="h-4 w-4" />
              <h2 className="text-[10px] font-medium uppercase tracking-label">Contact</h2>
            </div>
            <ul className="mt-4 space-y-3 text-[12px]">
              <li className="flex items-center gap-2.5"><Phone className="h-3.5 w-3.5 text-gold" /> {customer.phone || 'No phone'}</li>
              <li className="flex items-center gap-2.5"><Mail className="h-3.5 w-3.5 text-gold" /> {customer.email || 'No email'}</li>
              <li className="flex items-center gap-2.5"><MessageCircle className="h-3.5 w-3.5 text-gold" /> {customer.whatsapp || 'No WhatsApp'}</li>
            </ul>
          </section>
          <CustomerEditForm
            initial={{
              id: customer.id,
              name: customer.name,
              email: customer.email,
              phone: customer.phone,
              whatsapp: customer.whatsapp,
              notes: customer.notes,
            }}
          />
          <section className="border border-line bg-cream p-4 text-[10px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium uppercase tracking-label text-ink"><ShoppingBag className="h-3 w-3" /> Gifting history</p>
            <p className="mt-1.5">
              {customer.orders[0]
                ? `Last order ${customer.orders[0].orderNumber} on ${formatDate(customer.orders[0].createdAt)}.`
                : 'This customer has not placed an order yet.'}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
