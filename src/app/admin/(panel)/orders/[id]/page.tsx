import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, FileText, Gift, MapPin, MessageCircle, Phone, Printer, Truck, UserRound } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { formatLKR } from '@/lib/money';
import { formatDate, formatDateTime } from '@/lib/utils';
import { ORDER_STATUS_LABEL, ORDER_STATUS_ORDER } from '@/lib/constants';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';
import { OrderManager } from '@/components/admin/OrderManager';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: {
        items: { orderBy: { id: 'asc' } },
        history: { orderBy: { createdAt: 'asc' } },
        invoices: true,
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    getSettings(),
  ]);
  if (!order) notFound();

  const currentIndex = ORDER_STATUS_ORDER.indexOf(order.status);
  const invoice = order.invoices[0];

  return (
    <div>
      <Link href="/admin/orders" className="text-[9px] uppercase tracking-label text-muted hover:text-rose-ink">← Orders</Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Order detail</p>
          <h1 className="admin-heading mt-2">{order.orderNumber}</h1>
          <p className="mt-1 text-[12px] text-muted">Placed {formatDateTime(order.createdAt)} · {order.items.length} line items</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {invoice ? (
            <>
              <Link href={`/admin/invoices/${invoice.id}`} className="btn btn-ghost btn-sm">
                <FileText className="h-3.5 w-3.5" /> {invoice.invoiceNumber}
              </Link>
              <Link href={`/admin/print/invoice/${invoice.id}`} className="btn btn-ghost btn-sm">
                <Printer className="h-3.5 w-3.5" /> Print invoice
              </Link>
            </>
          ) : (
            <Link href={`/admin/invoices/new?order=${order.id}`} className="btn btn-primary btn-sm">
              <FileText className="h-3.5 w-3.5" /> Create invoice
            </Link>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.paymentStatus} />
        <span className="badge">{order.paymentMethod || 'Payment method TBC'}</span>
        {order.stockDeducted ? <span className="badge text-emerald-800">Stock deducted</span> : <span className="badge">Stock not deducted</span>}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="border border-line bg-paper">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-[10px] font-medium uppercase tracking-label">Items</h2>
            </div>
            <div className="divide-y divide-line px-5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 py-4">
                  <div>
                    <p className="text-[12px] font-medium">{item.name}</p>
                    {Array.isArray(item.options) && item.options.length > 0 && (
                      <p className="mt-1 text-[10px] text-muted">
                        {(item.options as { name: string; value: string }[]).map((option) => `${option.name}: ${option.value}`).join(' · ')}
                      </p>
                    )}
                    {item.personalization && <p className="mt-1 text-[10px] italic text-muted">“{item.personalization}”</p>}
                    <p className="mt-1 text-[10px] text-muted">{formatLKR(item.unitPrice)} × {item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-[12px] font-medium">{formatLKR(item.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-line px-5 py-4 text-[11px]">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatLKR(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-800"><span>Discount {order.promoCode && `(${order.promoCode})`}</span><span>−{formatLKR(order.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{order.deliveryFee === 0 ? 'Complimentary' : formatLKR(order.deliveryFee)}</span></div>
              {order.tax > 0 && <div className="flex justify-between"><span className="text-muted">Tax</span><span>{formatLKR(order.tax)}</span></div>}
              <div className="flex justify-between border-t border-line pt-2 text-sm font-medium"><span>Total</span><span>{formatLKR(order.total)}</span></div>
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="border border-line bg-paper p-5">
              <div className="flex items-center gap-2 text-gold-ink">
                <UserRound className="h-4 w-4" />
                <h2 className="text-[10px] font-medium uppercase tracking-label">Customer</h2>
              </div>
              <p className="mt-3 font-serif text-lg">{order.customerName}</p>
              <p className="mt-1 text-[11px] text-muted">{order.customerPhone}</p>
              {order.customerEmail && <p className="text-[11px] text-muted">{order.customerEmail}</p>}
              {order.customerWhatsapp && <p className="text-[11px] text-muted">WhatsApp: {order.customerWhatsapp}</p>}
              {order.user && (
                <Link href={`/admin/customers/${order.user.id}`} className="link-underline mt-3 inline-block">View customer profile</Link>
              )}
            </section>

            <section className="border border-line bg-paper p-5">
              <div className="flex items-center gap-2 text-gold-ink">
                <MapPin className="h-4 w-4" />
                <h2 className="text-[10px] font-medium uppercase tracking-label">Delivery</h2>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
                <span className="font-medium">{order.recipientName}</span>
                {order.recipientPhone && <><br />{order.recipientPhone}</>}
                <br />{order.addressLine1}
                {order.addressLine2 && <><br />{order.addressLine2}</>}
                <br />{order.city}{order.district && `, ${order.district}`}{order.postalCode && ` ${order.postalCode}`}
              </p>
              {order.deliveryDate && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
                  <Truck className="h-3.5 w-3.5 text-gold" /> Preferred {formatDate(order.deliveryDate)}
                </p>
              )}
              {order.instructions && <p className="mt-3 border-t border-line pt-3 text-[10px] leading-relaxed text-muted">{order.instructions}</p>}
            </section>
          </div>

          {order.giftMessage && (
            <section className="border border-line bg-blush/30 p-5">
              <div className="flex items-center gap-2 text-gold-ink">
                <Gift className="h-4 w-4" />
                <h2 className="text-[10px] font-medium uppercase tracking-label">Gift message</h2>
              </div>
              <p className="mt-3 font-serif text-xl leading-relaxed text-ink-soft">“{order.giftMessage}”</p>
            </section>
          )}

          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Timeline & audit</h2>
            <ol className="mt-4 space-y-0">
              {order.history.map((entry, index) => (
                <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
                  {index < order.history.length - 1 && <span className="absolute left-[9px] top-5 h-full w-px bg-line" />}
                  <span className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-rose bg-rose text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-medium">{ORDER_STATUS_LABEL[entry.status]}</p>
                      <p className="text-[9px] text-muted">{formatDateTime(entry.createdAt)}</p>
                    </div>
                    {entry.note && <p className="mt-0.5 text-[10px] text-muted">{entry.note}</p>}
                    {entry.createdBy && <p className="mt-0.5 text-[9px] text-muted/60">by {entry.createdBy}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside>
          <OrderManager
            order={{
              id: order.id,
              orderNumber: order.orderNumber,
              status: order.status,
              paymentStatus: order.paymentStatus,
              paymentMethod: order.paymentMethod,
              notes: order.notes,
              customerName: order.customerName,
              customerPhone: order.customerPhone,
              total: order.total,
              publicToken: order.publicToken,
            }}
            paymentMethods={settings.paymentMethods}
          />
          <div className="mt-4 border border-line bg-cream p-4 text-[10px] leading-relaxed text-muted">
            <p className="font-medium uppercase tracking-label text-ink">Stock policy</p>
            <p className="mt-1">
              Current policy: {settings.stockPolicy === 'on_order' ? 'deduct when order is placed' : 'deduct when order is confirmed'}.
              Status changes follow this rule and are recorded in stock movements.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
