import Link from 'next/link';
import { FileText, Plus, Search } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { formatDate } from '@/lib/utils';
import { PaymentStatusBadge } from '@/components/ui/ProductCard';

export const dynamic = 'force-dynamic';

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; payment?: string }>;
}) {
  await requireAdmin();
  const { q, payment } = await searchParams;
  const paymentStatuses = ['UNPAID', 'PARTIAL', 'PAID', 'REFUNDED'] as const;
  const where: Prisma.InvoiceWhereInput = {
    ...(payment && (paymentStatuses as readonly string[]).includes(payment)
      ? { paymentStatus: payment as (typeof paymentStatuses)[number] }
      : {}),
    ...(q
      ? {
          OR: [
            { invoiceNumber: { contains: q, mode: 'insensitive' } },
            { customerName: { contains: q, mode: 'insensitive' } },
            { customerPhone: { contains: q } },
          ],
        }
      : {}),
  };

  const [invoices, aggregate, paidAgg, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      include: { customer: { select: { id: true, name: true } }, order: { select: { id: true, orderNumber: true } } },
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.invoice.aggregate({ _sum: { total: true, amountPaid: true }, _count: true }),
    prisma.invoice.aggregate({ where: { paymentStatus: 'PAID' }, _sum: { total: true } }),
    prisma.invoice.count({ where }),
  ]);

  const billed = aggregate._sum.total || 0;
  const collected = aggregate._sum.amountPaid || 0;
  const outstanding = Math.max(0, billed - collected);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Billing</p>
          <h1 className="admin-heading mt-2">Invoices</h1>
          <p className="mt-1 text-[12px] text-muted">{total} invoices matching this view.</p>
        </div>
        <Link href="/admin/invoices/new" className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Create invoice
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Invoices issued', value: String(aggregate._count) },
          { label: 'Total billed', value: formatLKR(billed) },
          { label: 'Payments received', value: formatLKR(collected) },
          { label: 'Outstanding', value: formatLKR(outstanding) },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-paper p-4">
            <p className="text-[9px] uppercase tracking-label text-muted">{stat.label}</p>
            <p className="mt-2 font-serif text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <form className="mt-4 flex flex-col gap-2 border border-line bg-paper p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search invoice number, customer, phone…" className="input h-9 py-1.5 pl-9 text-xs" />
        </div>
        <select name="payment" defaultValue={payment || ''} className="select h-9 py-1.5 text-xs sm:w-44">
          <option value="">Any payment status</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PARTIAL">Partially paid</option>
          <option value="PAID">Paid</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <button type="submit" className="btn btn-ghost btn-sm h-9">Search</button>
        {(q || payment) && <Link href="/admin/invoices" className="self-center text-[9px] uppercase tracking-label text-rose-ink">Clear</Link>}
      </form>

      <div className="mt-4 overflow-hidden border border-line bg-paper">
        {invoices.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <FileText className="h-7 w-7 text-gold" />
            <p className="mt-4 font-serif text-2xl">No invoices found</p>
            <p className="mt-1 text-sm text-muted">Create a manual bill or invoice an existing order.</p>
            <Link href="/admin/invoices/new" className="btn btn-sm mt-5">Create invoice</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-luxe min-w-[820px]">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Issued</th>
                  <th>Payment</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Paid</th>
                  <th className="text-right">Balance</th>
                  <th className="text-right">Open</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <Link href={`/admin/invoices/${invoice.id}`} className="text-[11px] font-medium hover:text-rose-ink">{invoice.invoiceNumber}</Link>
                      {invoice.order && <p className="text-[9px] text-muted">{invoice.order.orderNumber}</p>}
                    </td>
                    <td>
                      <p className="text-[11px]">{invoice.customerName}</p>
                      <p className="text-[9px] text-muted">{invoice.customerPhone}</p>
                    </td>
                    <td className="text-[10px] text-muted">{formatDate(invoice.issuedAt)}</td>
                    <td><PaymentStatusBadge status={invoice.paymentStatus} /></td>
                    <td className="text-right text-[11px]">{formatLKR(invoice.total)}</td>
                    <td className="text-right text-[11px]">{formatLKR(invoice.amountPaid)}</td>
                    <td className="text-right text-[11px] font-medium">{formatLKR(Math.max(0, invoice.total - invoice.amountPaid))}</td>
                    <td className="text-right">
                      <Link href={`/admin/invoices/${invoice.id}`} className="text-[9px] uppercase tracking-label text-rose-ink">View</Link>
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
