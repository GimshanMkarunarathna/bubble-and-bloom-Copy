import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { InvoiceDocument, type InvoiceView } from '@/components/invoice/InvoiceDocument';
import { InvoiceActions } from '@/components/invoice/InvoiceActions';

export const dynamic = 'force-dynamic';

export default async function AdminPrintInvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ format?: string }>;
}) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [invoice, settings] = await Promise.all([
    prisma.invoice.findUnique({ where: { id }, include: { items: { orderBy: { id: 'asc' } } } }),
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
      <header className="no-print border-b border-line bg-paper">
        <div className="container-site flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/admin/invoices/${invoice.id}`} className="inline-flex h-9 w-9 items-center justify-center border border-line text-muted hover:text-ink" aria-label="Back to invoice">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="text-[9px] uppercase tracking-label text-muted">Studio admin · print view</p>
              <p className="text-[12px] font-medium">{invoice.invoiceNumber}</p>
            </div>
          </div>
          <Link href={`/admin/invoices/${invoice.id}/edit`} className="btn btn-ghost btn-sm">
            <Pencil className="h-3.5 w-3.5" /> Edit invoice
          </Link>
        </div>
      </header>

      <div className="container-site pt-6">
        <InvoiceActions
          invoice={view}
          settings={settings}
          basePath={`/admin/print/invoice/${invoice.id}`}
          publicPath={`/invoice/${invoice.publicToken}`}
          variant={variant}
        />
      </div>

      <div className="mt-6 px-3 sm:px-6">
        <InvoiceDocument invoice={view} settings={settings} variant={variant} />
      </div>
    </div>
  );
}
