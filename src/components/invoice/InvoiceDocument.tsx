import Image from 'next/image';
import { formatLKR } from '@/lib/money';
import { formatDate } from '@/lib/utils';
import { PAYMENT_STATUS_LABEL } from '@/lib/constants';
import type { SiteSettings } from '@/lib/settings';
import { cn } from '@/lib/utils';
import type { PaymentStatus } from '@prisma/client';

export type InvoiceView = {
  invoiceNumber: string;
  issuedAt: string;
  dueDate: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  customerAddress: string | null;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  notes: string | null;
  footerNote: string | null;
  items: { id: string; name: string; description: string | null; quantity: number; unitPrice: number; lineTotal: number }[];
};

export function InvoiceDocument({
  invoice,
  settings,
  variant = 'a4',
}: {
  invoice: InvoiceView;
  settings: SiteSettings;
  variant?: 'a4' | 'receipt';
}) {
  const balance = Math.max(0, invoice.total - invoice.amountPaid);
  const receipt = variant === 'receipt';

  return (
    <article
      className={cn(
        'invoice-sheet mx-auto bg-white text-ink',
        receipt
          ? 'w-full max-w-[340px] px-4 py-5 text-[10px]'
          : 'w-full max-w-[820px] px-7 py-9 shadow-[0_30px_80px_-40px_rgba(47,39,35,.45)] sm:px-12 sm:py-12',
      )}
    >
      <header className={cn('flex items-start justify-between gap-6 border-b border-[#e5dbd3]', receipt ? 'pb-4' : 'pb-7')}>
        <div>
          {settings.logoUrl ? (
            <span className={cn('relative block', receipt ? 'h-8 w-28' : 'h-12 w-44')}>
              <Image src={settings.logoUrl} alt={settings.brandName} fill sizes="200px" className="object-contain object-left" />
            </span>
          ) : (
            <>
              <p className={cn('font-serif uppercase leading-none tracking-[0.14em]', receipt ? 'text-base' : 'text-2xl')}>
                {settings.brandName}
              </p>
              <p className={cn('mt-1.5 uppercase tracking-[0.28em] text-[#8f5a57]', receipt ? 'text-[5px]' : 'text-[8px]')}>
                {settings.tagline}
              </p>
            </>
          )}
          <div className={cn('mt-3 leading-relaxed text-[#6d5f57]', receipt ? 'text-[8px]' : 'text-[10px]')}>
            <p>{settings.address}</p>
            <p>{settings.contactPhone} · {settings.email}</p>
          </div>
        </div>
        <div className="text-right">
          <p className={cn('font-serif', receipt ? 'text-lg' : 'text-3xl')}>Invoice</p>
          <p className={cn('mt-1 tracking-[0.08em] text-[#6d5f57]', receipt ? 'text-[8px]' : 'text-[10px]')}>
            {invoice.invoiceNumber}
          </p>
          <span
            className={cn(
              'mt-2 inline-block border px-2 py-0.5 uppercase tracking-[0.14em]',
              invoice.paymentStatus === 'PAID'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : invoice.paymentStatus === 'PARTIAL'
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-[#e0cfc3] bg-[#faf6f1] text-[#8f5a57]',
              receipt ? 'text-[6px]' : 'text-[8px]',
            )}
          >
            {PAYMENT_STATUS_LABEL[invoice.paymentStatus]}
          </span>
        </div>
      </header>

      <section className={cn('grid gap-5', receipt ? 'grid-cols-1 py-4' : 'grid-cols-2 py-7')}>
        <div>
          <p className={cn('uppercase tracking-[0.2em] text-[#9a897e]', receipt ? 'text-[6px]' : 'text-[8px]')}>Billed to</p>
          <p className={cn('mt-2 font-serif', receipt ? 'text-sm' : 'text-lg')}>{invoice.customerName}</p>
          <div className={cn('mt-1 leading-relaxed text-[#6d5f57]', receipt ? 'text-[8px]' : 'text-[11px]')}>
            <p>{invoice.customerPhone}</p>
            {invoice.customerEmail && <p>{invoice.customerEmail}</p>}
            {invoice.customerAddress && <p className="whitespace-pre-line">{invoice.customerAddress}</p>}
          </div>
        </div>
        <div className={cn(receipt ? '' : 'text-right')}>
          <div className={cn('space-y-1.5', receipt ? 'text-[8px]' : 'text-[11px]')}>
            <p><span className="text-[#9a897e]">Issued</span> <span className="ml-2">{formatDate(invoice.issuedAt)}</span></p>
            {invoice.dueDate && <p><span className="text-[#9a897e]">Due</span> <span className="ml-2">{formatDate(invoice.dueDate)}</span></p>}
            {invoice.paymentMethod && <p><span className="text-[#9a897e]">Method</span> <span className="ml-2">{invoice.paymentMethod}</span></p>}
          </div>
        </div>
      </section>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y border-[#e5dbd3] bg-[#faf6f1]">
            <th className={cn('text-left font-medium uppercase tracking-[0.14em] text-[#7a6b62]', receipt ? 'px-1 py-1.5 text-[6px]' : 'px-3 py-2.5 text-[8px]')}>Item</th>
            <th className={cn('text-center font-medium uppercase tracking-[0.14em] text-[#7a6b62]', receipt ? 'px-1 py-1.5 text-[6px]' : 'px-3 py-2.5 text-[8px]')}>Qty</th>
            {!receipt && <th className="px-3 py-2.5 text-right text-[8px] font-medium uppercase tracking-[0.14em] text-[#7a6b62]">Rate</th>}
            <th className={cn('text-right font-medium uppercase tracking-[0.14em] text-[#7a6b62]', receipt ? 'px-1 py-1.5 text-[6px]' : 'px-3 py-2.5 text-[8px]')}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr key={item.id} className="border-b border-[#eee6df] align-top">
              <td className={cn(receipt ? 'px-1 py-2' : 'px-3 py-3')}>
                <p className={cn(receipt ? 'text-[8px]' : 'text-[12px]')}>{item.name}</p>
                {item.description && <p className={cn('mt-0.5 text-[#8a7b71]', receipt ? 'text-[6.5px]' : 'text-[9px]')}>{item.description}</p>}
              </td>
              <td className={cn('text-center align-top', receipt ? 'px-1 py-2 text-[8px]' : 'px-3 py-3 text-[11px]')}>{item.quantity}</td>
              {!receipt && <td className="px-3 py-3 text-right text-[11px]">{formatLKR(item.unitPrice)}</td>}
              <td className={cn('text-right align-top', receipt ? 'px-1 py-2 text-[8px]' : 'px-3 py-3 text-[11px]')}>{formatLKR(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className={cn('flex', receipt ? 'justify-end pt-3' : 'justify-end pt-6')}>
        <div className={cn('space-y-2', receipt ? 'w-full text-[8px]' : 'w-[300px] text-[11px]')}>
          <div className="flex justify-between"><span className="text-[#7a6b62]">Subtotal</span><span>{formatLKR(invoice.subtotal)}</span></div>
          {invoice.discount > 0 && <div className="flex justify-between"><span className="text-[#7a6b62]">Discount</span><span>−{formatLKR(invoice.discount)}</span></div>}
          <div className="flex justify-between"><span className="text-[#7a6b62]">Delivery</span><span>{invoice.deliveryFee === 0 ? 'Complimentary' : formatLKR(invoice.deliveryFee)}</span></div>
          {invoice.tax > 0 && <div className="flex justify-between"><span className="text-[#7a6b62]">Tax</span><span>{formatLKR(invoice.tax)}</span></div>}
          <div className={cn('flex justify-between border-t border-[#e5dbd3] pt-2 font-medium', receipt ? 'text-[10px]' : 'text-sm')}>
            <span>Total</span><span>{formatLKR(invoice.total)}</span>
          </div>
          {invoice.amountPaid > 0 && (
            <div className="flex justify-between text-[#6d5f57]"><span>Amount paid</span><span>{formatLKR(invoice.amountPaid)}</span></div>
          )}
          {balance > 0 && (
            <div className="flex justify-between font-medium text-[#8f5a57]"><span>Balance due</span><span>{formatLKR(balance)}</span></div>
          )}
        </div>
      </section>

      {(invoice.notes || settings.bankDetails) && (
        <section className={cn('mt-6 grid gap-4 border-t border-[#e5dbd3] pt-5', receipt ? 'grid-cols-1 text-[7px]' : 'grid-cols-2 text-[9.5px]')}>
          {invoice.notes && (
            <div>
              <p className="uppercase tracking-[0.18em] text-[#9a897e]">Notes</p>
              <p className="mt-1.5 whitespace-pre-line leading-relaxed text-[#6d5f57]">{invoice.notes}</p>
            </div>
          )}
          {settings.bankDetails && (
            <div>
              <p className="uppercase tracking-[0.18em] text-[#9a897e]">Payment details</p>
              <p className="mt-1.5 whitespace-pre-line leading-relaxed text-[#6d5f57]">{settings.bankDetails}</p>
            </div>
          )}
        </section>
      )}

      <footer className={cn('mt-7 border-t border-[#e5dbd3] pt-4 text-center leading-relaxed text-[#8a7b71]', receipt ? 'text-[6.5px]' : 'text-[9px]')}>
        <p>{invoice.footerNote || settings.invoiceFooter}</p>
        <p className="mt-1.5 uppercase tracking-[0.2em] text-[#b69a70]">{settings.brandName} · {settings.contactPhone}</p>
      </footer>
    </article>
  );
}
