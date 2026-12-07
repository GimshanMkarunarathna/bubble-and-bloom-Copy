import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { InvoiceDocument, type InvoiceView } from '@/components/invoice/InvoiceDocument';
import { InvoiceActions } from '@/components/invoice/InvoiceActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Invoice', robots: { index: false, follow: false } };

export default async function PublicInvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ format?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  const [invoice, settings] = await Promise.all([
    prisma.invoice.findUnique({
      where: { publicToken: token },
      include: { items: { orderBy: { id: 'asc' } }, order: { select: { publicToken: true } } },
    }),
    getSettings(),
  ]);
  if (!invoice) notFound();

  const variant = query.format === 'receipt' ? 'receipt' : 'a4';
  const view: InvoiceView = {
    invoiceNumber: invoice.invoiceNumber,
    issuedAt: invoice.issuedAt.toISOString(),
    dueDate: invoice.dueDate?.toISOString() || null,
    customerName: invoice.customerName,
    customerPhone: invoice.customerPhone,
    customerEmail: invoice.customerEmail,
    customerAddress: invoice.customerAddress,
    subtotal: invoice.subtotal,
    discount: invoice.discount,
    deliveryFee: invoice.deliveryFee,
    tax: invoice.tax,
    total: invoice.total,
    amountPaid: invoice.amountPaid,
    paymentStatus: invoice.paymentStatus,
    paymentMethod: invoice.paymentMethod,
    notes: invoice.notes,
    footerNote: invoice.footerNote,
    items: invoice.items.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  };

  return (
    <div className="min-h-screen bg-[#efe8e1] pb-14">
      <style>{`@page { size: ${variant === 'receipt' ? '80mm auto' : 'A4'}; margin: 0; }`}</style>
      <header className="no-print border-b border-line bg-cream">
        <div className="container-site flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-lg uppercase tracking-[0.14em]">{settings.brandName}</p>
            <p className="text-[7px] uppercase tracking-[0.28em] text-gold-ink">{settings.tagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-gold" /> Secure invoice link</span>
            {invoice.order && (
              <Link href={`/order/${invoice.order.publicToken}`} className="link-underline">
                Back to order
              </Link>
            )}
            <Link href="/shop" className="link-underline">Shop gifts</Link>
          </div>
        </div>
      </header>

      <div className="container-site pt-6">
        <InvoiceActions invoice={view} settings={settings} basePath={`/invoice/${token}`} variant={variant} />
      </div>

      <div className="mt-6 px-3 sm:px-6">
        <InvoiceDocument invoice={view} settings={settings} variant={variant} />
      </div>

      <p className="no-print mt-6 text-center text-[10px] text-muted">
        This invoice was issued by {settings.brandName}. If you have a question, contact {settings.email}.
      </p>
    </div>
  );
}
