import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Circle, Clock3, FileText, Gift, MapPin, MessageCircle, PackageCheck, Phone, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { formatLKR } from '@/lib/money';
import { formatDate, formatDateTime } from '@/lib/utils';
import { ORDER_STATUS_LABEL, ORDER_STATUS_ORDER } from '@/lib/constants';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/ProductCard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Order tracking', robots: { index: false, follow: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { publicToken: token },
      include: {
        items: true,
        history: { orderBy: { createdAt: 'asc' } },
        invoices: { select: { invoiceNumber: true, publicToken: true } },
      },
    }),
    getSettings(),
  ]);
  if (!order) notFound();

  const placed = query.placed === '1';
  const currentIndex = ORDER_STATUS_ORDER.indexOf(order.status);
  const cancelled = order.status === 'CANCELLED';
  const statusSteps = ORDER_STATUS_ORDER.map((status) => ({
    status,
    label: ORDER_STATUS_LABEL[status],
    done: !cancelled && currentIndex >= ORDER_STATUS_ORDER.indexOf(status),
    current: order.status === status,
    history: order.history.find((entry) => entry.status === status),
  }));

  const waMessage = encodeURIComponent(
    `Hello ${settings.brandName}, I would like to ask about order ${order.orderNumber}.`,
  );

  return (
    <div className="container-site py-12 sm:py-16">
      {placed && (
        <div className="mb-8 flex flex-col items-start gap-4 border border-emerald-200 bg-emerald-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white">
              <Check className="h-4 w-4" />
            </span>
            <div>
              <p className="font-serif text-xl text-emerald-900">Thank you — your order is with us.</p>
              <p className="mt-1 text-[12px] leading-relaxed text-emerald-800">
                We have received order {order.orderNumber}. Our studio will confirm availability and delivery shortly.
              </p>
            </div>
          </div>
          <a
            href={`https://wa.me/${settings.whatsappNumber}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm border-emerald-700 bg-emerald-700 text-white hover:border-emerald-800 hover:bg-emerald-800"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Message the studio
          </a>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-4">Order tracking</p>
          <h1 className="display text-[clamp(2.4rem,5vw,4rem)]">{order.orderNumber}</h1>
          <p className="mt-2 text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div className="space-y-8">
          <section className="border border-line bg-paper p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-gold" />
              <h2 className="text-[10px] font-medium uppercase tracking-label">Order journey</h2>
            </div>
            {cancelled ? (
              <div className="mt-5 border border-rose/30 bg-rose/5 px-4 py-4 text-sm text-rose-ink">
                This order was cancelled. {order.notes ? `Note: ${order.notes}` : 'Please contact the studio if you need help.'}
              </div>
            ) : (
              <ol className="mt-6 space-y-0">
                {statusSteps.map((step, index) => (
                  <li key={step.status} className="relative flex gap-4 pb-7 last:pb-0">
                    {index < statusSteps.length - 1 && (
                      <span className={`absolute left-[11px] top-6 h-full w-px ${step.done ? 'bg-rose' : 'bg-line'}`} />
                    )}
                    <span
                      className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        step.done ? 'border-rose bg-rose text-white' : 'border-line-strong bg-paper text-muted'
                      }`}
                    >
                      {step.done ? <Check className="h-3 w-3" /> : <Circle className="h-2 w-2 fill-current" />}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className={`text-[13px] font-medium ${step.current ? 'text-rose-ink' : 'text-ink'}`}>
                          {step.label}
                        </p>
                        {step.history && (
                          <p className="text-[10px] text-muted">{formatDateTime(step.history.createdAt)}</p>
                        )}
                      </div>
                      {step.history?.note && <p className="mt-0.5 text-[11px] text-muted">{step.history.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="border border-line bg-paper">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-[10px] font-medium uppercase tracking-label">Your gifts</h2>
            </div>
            <div className="divide-y divide-line px-6">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 py-4">
                  <div>
                    <p className="font-serif text-lg">{item.name}</p>
                    {Array.isArray(item.options) && item.options.length > 0 && (
                      <p className="mt-1 text-[11px] text-muted">
                        {(item.options as { name: string; value: string }[])
                          .map((option) => `${option.name}: ${option.value}`)
                          .join(' · ')}
                      </p>
                    )}
                    {item.personalization && <p className="mt-1 text-[11px] italic text-muted">“{item.personalization}”</p>}
                    <p className="mt-1 text-[11px] text-muted">Quantity {item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm">{formatLKR(item.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-line px-6 py-4 text-sm">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatLKR(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-800"><span>Discount</span><span>−{formatLKR(order.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{order.deliveryFee === 0 ? 'Complimentary' : formatLKR(order.deliveryFee)}</span></div>
              {order.tax > 0 && <div className="flex justify-between"><span className="text-muted">Tax</span><span>{formatLKR(order.tax)}</span></div>}
              <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><span>Total</span><span>{formatLKR(order.total)}</span></div>
            </div>
          </section>

          {order.giftMessage && (
            <section className="border border-line bg-blush/30 p-6">
              <div className="flex items-center gap-2 text-gold-ink">
                <Gift className="h-4 w-4" />
                <h2 className="text-[10px] font-medium uppercase tracking-label">Gift message</h2>
              </div>
              <p className="mt-3 font-serif text-xl leading-relaxed text-ink-soft">“{order.giftMessage}”</p>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <div className="border border-line bg-paper p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Delivery details</h2>
            <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-ink-soft">
              <p className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  {order.recipientName}
                  <br />
                  {order.addressLine1}
                  {order.addressLine2 && <><br />{order.addressLine2}</>}
                  <br />
                  {order.city}
                  {order.district && `, ${order.district}`}
                  {order.postalCode && ` ${order.postalCode}`}
                </span>
              </p>
              <p className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{order.recipientPhone || order.customerPhone}</span>
              </p>
              {order.deliveryDate && (
                <p className="flex gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>Preferred delivery: {formatDate(order.deliveryDate)}</span>
                </p>
              )}
            </div>
            {order.instructions && (
              <p className="mt-4 border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
                Instructions: {order.instructions}
              </p>
            )}
          </div>

          <div className="border border-line bg-paper p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Payment</h2>
            <div className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-muted">Method</span><span>{order.paymentMethod || 'To be confirmed'}</span></div>
              <div className="flex justify-between"><span className="text-muted">Status</span><PaymentStatusBadge status={order.paymentStatus} /></div>
            </div>
            {order.paymentMethod === 'Bank Transfer' && settings.bankDetails && (
              <p className="mt-4 whitespace-pre-line border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
                {settings.bankDetails}
              </p>
            )}
          </div>

          {order.invoices.length > 0 && (
            <div className="border border-line bg-paper p-6">
              <h2 className="text-[10px] font-medium uppercase tracking-label">Your invoice</h2>
              <div className="mt-3 space-y-2">
                {order.invoices.map((invoice) => (
                  <Link
                    key={invoice.publicToken}
                    href={`/invoice/${invoice.publicToken}`}
                    className="flex items-center justify-between border border-line px-3 py-2.5 text-[12px] transition hover:border-ink"
                  >
                    <span className="flex items-center gap-2"><FileText className="h-3.5 w-3.5 text-gold" /> {invoice.invoiceNumber}</span>
                    <span className="text-[9px] uppercase tracking-label text-rose-ink">View</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="border border-line bg-cream p-6">
            <div className="flex items-center gap-2 text-gold-ink">
              <Clock3 className="h-4 w-4" />
              <h2 className="text-[10px] font-medium uppercase tracking-label">Need help?</h2>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Our studio is happy to help with delivery changes, additions or gift notes.
            </p>
            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm mt-4 w-full"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp the studio
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
