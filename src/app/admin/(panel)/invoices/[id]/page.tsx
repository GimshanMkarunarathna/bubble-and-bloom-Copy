import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, FileText, History, Pencil, Printer, UserRound } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { formatLKR } from '@/lib/money';
import { formatDateTime } from '@/lib/utils';
import { PaymentStatusBadge } from '@/components/ui/ProductCard';
import { InvoiceDocument, type InvoiceView } from '@/components/invoice/InvoiceDocument';

export const dynamic = 'force-dynamic';

export default async function AdminInvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [invoice, settings] = await Promise.all([
    prisma.invoice.findUnique({
      where: { id },
      include: {
        items: { orderBy: { id: 'asc' } },
        revisions: { orderBy: { createdAt: 'desc' } },
        customer: { select: { id: true, name: true } },
        order: { select: { id: true, orderNumber: true } },
        createdBy: { select: { name: true } },
      },
    }),
    getSettings(),
  ]);
  if (!invoice) notFound();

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
    <div>
      <Link href="/admin/invoices" className="text-[9px] uppercase tracking-label text-muted hover:text-rose-ink">← Invoices</Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Invoice</p>
          <h1 className="admin-heading mt-2">{invoice.invoiceNumber}</h1>
          <p className="mt-1 text-[12px] text-muted">Issued {formatDateTime(invoice.issuedAt)} · {invoice.items.length} line items</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/invoices/${invoice.id}/edit`} className="btn btn-ghost btn-sm">
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Link>
          <Link href={`/admin/print/invoice/${invoice.id}`} className="btn btn-ghost btn-sm">
            <Printer className="h-3.5 w-3.5" /> Print
          </Link>
          <Link href={`/invoice/${invoice.publicToken}`} target="_blank" className="btn btn-primary btn-sm">
            <ExternalLink className="h-3.5 w-3.5" /> Public invoice
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PaymentStatusBadge status={invoice.paymentStatus} />
        <span className="badge">Total {formatLKR(invoice.total)}</span>
        <span className="badge">Paid {formatLKR(invoice.amountPaid)}</span>
        {invoice.total - invoice.amountPaid > 0 && <span className="badge text-rose-ink">Balance {formatLKR(invoice.total - invoice.amountPaid)}</span>}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="overflow-x-auto border border-line bg-[#efe8e1] p-4">
          <div className="min-w-[720px]">
            <InvoiceDocument invoice={view} settings={settings} />
          </div>
        </div>

        <aside className="space-y-5">
          <section className="border border-line bg-paper p-5">
            <div className="flex items-center gap-2 text-gold-ink">
              <UserRound className="h-4 w-4" />
              <h2 className="text-[10px] font-medium uppercase tracking-label">Billed to</h2>
            </div>
            <p className="mt-3 font-serif text-lg">{invoice.customerName}</p>
            <p className="mt-1 text-[11px] text-muted">{invoice.customerPhone}</p>
            {invoice.customerEmail && <p className="text-[11px] text-muted">{invoice.customerEmail}</p>}
            {invoice.customerAddress && <p className="mt-2 text-[11px] leading-relaxed text-muted">{invoice.customerAddress}</p>}
            {invoice.customer && (
              <Link href={`/admin/customers/${invoice.customer.id}`} className="link-underline mt-3 inline-block">Customer profile</Link>
            )}
          </section>

          <section className="border border-line bg-paper p-5">
            <div className="flex items-center gap-2 text-gold-ink">
              <FileText className="h-4 w-4" />
              <h2 className="text-[10px] font-medium uppercase tracking-label">Linked order</h2>
            </div>
            {invoice.order ? (
              <Link href={`/admin/orders/${invoice.order.id}`} className="mt-3 flex items-center justify-between border border-line px-3 py-2.5 text-[11px] hover:border-ink">
                {invoice.order.orderNumber} <span className="text-[9px] uppercase tracking-label text-rose-ink">Open</span>
              </Link>
            ) : (
              <p className="mt-3 text-[11px] text-muted">This is a manual invoice, not linked to an order.</p>
            )}
            <p className="mt-3 text-[10px] text-muted">Created by {invoice.createdBy?.name || 'Studio admin'}</p>
          </section>

          <section className="border border-line bg-paper p-5">
            <div className="flex items-center gap-2 text-gold-ink">
              <History className="h-4 w-4" />
              <h2 className="text-[10px] font-medium uppercase tracking-label">Audit history</h2>
            </div>
            {invoice.revisions.length === 0 ? (
              <p className="mt-3 text-[11px] text-muted">No edits yet. The original invoice is current.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {invoice.revisions.map((revision) => {
                  const snapshot = revision.snapshot as { total?: number; invoiceNumber?: string } | null;
                  return (
                    <li key={revision.id} className="py-2.5">
                      <p className="text-[10px] font-medium">Previous version</p>
                      <p className="mt-0.5 text-[9px] text-muted">
                        {formatDateTime(revision.createdAt)} · total {formatLKR(snapshot?.total || 0)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 border-t border-line pt-3 text-[9px] leading-relaxed text-muted">
              Each edit saves a snapshot before changes are applied, preserving the invoice history.
            </p>
          </section>

          <section className="border border-line bg-cream p-4">
            <p className="text-[9px] uppercase tracking-label text-muted">Share securely</p>
            <p className="mt-1.5 break-all text-[10px] leading-relaxed text-muted">
              /invoice/{invoice.publicToken.slice(0, 10)}…
            </p>
            <Link href={`/invoice/${invoice.publicToken}`} target="_blank" className="btn btn-ghost btn-sm mt-3 w-full">
              Open customer invoice <ExternalLink className="h-3 w-3" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
