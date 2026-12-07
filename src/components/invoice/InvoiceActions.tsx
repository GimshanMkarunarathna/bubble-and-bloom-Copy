'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Copy, Download, Loader2, MessageCircle, Printer, ReceiptText, FileText } from 'lucide-react';
import type { InvoiceView } from '@/components/invoice/InvoiceDocument';
import type { SiteSettings } from '@/lib/settings';
import { formatLKR } from '@/lib/money';
import { normalizeSriLankanPhone } from '@/lib/phone';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/components/providers/ToastProvider';

export function InvoiceActions({
  invoice,
  settings,
  basePath,
  publicPath,
  variant,
  showShare = true,
}: {
  invoice: InvoiceView;
  settings: SiteSettings;
  basePath: string;
  publicPath?: string;
  variant: 'a4' | 'receipt';
  showShare?: boolean;
}) {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const phone = normalizeSriLankanPhone(invoice.customerPhone);
  const sharePath = publicPath || basePath;
  const url = typeof window !== 'undefined' ? `${window.location.origin}${sharePath}` : sharePath;

  function print() {
    window.print();
  }

  async function download() {
    setDownloading(true);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 48;
      let y = 56;

      doc.setFont('times', 'normal');
      doc.setFontSize(22);
      doc.setTextColor(47, 39, 35);
      doc.text(settings.brandName.toUpperCase(), margin, y);
      doc.setFontSize(8);
      doc.setTextColor(143, 90, 87);
      doc.text(settings.tagline.toUpperCase(), margin, y + 15);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(109, 95, 87);
      doc.text(settings.address, margin, y + 34);
      doc.text(`${settings.contactPhone}  ·  ${settings.email}`, margin, y + 46);

      doc.setFont('times', 'normal');
      doc.setFontSize(24);
      doc.setTextColor(47, 39, 35);
      doc.text('INVOICE', pageWidth - margin, y, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(109, 95, 87);
      doc.text(invoice.invoiceNumber, pageWidth - margin, y + 16, { align: 'right' });
      doc.text(`Issued ${formatDate(invoice.issuedAt)}`, pageWidth - margin, y + 30, { align: 'right' });
      if (invoice.dueDate) doc.text(`Due ${formatDate(invoice.dueDate)}`, pageWidth - margin, y + 42, { align: 'right' });

      y += 78;
      doc.setDrawColor(229, 219, 211);
      doc.line(margin, y, pageWidth - margin, y);
      y += 22;

      doc.setFontSize(7);
      doc.setTextColor(154, 137, 126);
      doc.text('BILLED TO', margin, y);
      doc.setFontSize(11);
      doc.setTextColor(47, 39, 35);
      doc.text(invoice.customerName, margin, y + 15);
      doc.setFontSize(8.5);
      doc.setTextColor(109, 95, 87);
      doc.text(invoice.customerPhone, margin, y + 28);
      if (invoice.customerEmail) doc.text(invoice.customerEmail, margin, y + 40);
      if (invoice.customerAddress) {
        const lines = doc.splitTextToSize(invoice.customerAddress, 220);
        doc.text(lines, margin, y + 52);
      }

      doc.setFontSize(7);
      doc.setTextColor(154, 137, 126);
      doc.text('PAYMENT', pageWidth - margin - 150, y);
      doc.setFontSize(8.5);
      doc.setTextColor(109, 95, 87);
      doc.text(`Status: ${invoice.paymentStatus.replace('_', ' ').toLowerCase()}`, pageWidth - margin - 150, y + 15);
      doc.text(`Method: ${invoice.paymentMethod || 'To be confirmed'}`, pageWidth - margin - 150, y + 28);

      y += 85;
      doc.setFillColor(250, 246, 241);
      doc.rect(margin, y, pageWidth - margin * 2, 22, 'F');
      doc.setFontSize(7);
      doc.setTextColor(122, 107, 98);
      doc.text('ITEM', margin + 8, y + 14);
      doc.text('QTY', pageWidth - margin - 160, y + 14, { align: 'center' });
      doc.text('RATE', pageWidth - margin - 90, y + 14, { align: 'right' });
      doc.text('AMOUNT', pageWidth - margin - 8, y + 14, { align: 'right' });
      y += 30;

      doc.setTextColor(47, 39, 35);
      for (const item of invoice.items) {
        if (y > 680) {
          doc.addPage();
          y = 60;
        }
        doc.setFontSize(9);
        doc.text(item.name, margin + 8, y);
        doc.setFontSize(8);
        doc.text(String(item.quantity), pageWidth - margin - 160, y, { align: 'center' });
        doc.text(formatLKR(item.unitPrice), pageWidth - margin - 90, y, { align: 'right' });
        doc.text(formatLKR(item.lineTotal), pageWidth - margin - 8, y, { align: 'right' });
        if (item.description) {
          doc.setFontSize(7);
          doc.setTextColor(138, 123, 113);
          const lines = doc.splitTextToSize(item.description, 320);
          doc.text(lines, margin + 8, y + 11);
          y += 11 * lines.length;
          doc.setTextColor(47, 39, 35);
        }
        y += 22;
        doc.setDrawColor(238, 230, 223);
        doc.line(margin, y - 8, pageWidth - margin, y - 8);
      }

      y += 6;
      const totalsX = pageWidth - margin - 190;
      const valueX = pageWidth - margin;
      doc.setFontSize(8.5);
      doc.setTextColor(122, 107, 98);
      doc.text('Subtotal', totalsX, y);
      doc.setTextColor(47, 39, 35);
      doc.text(formatLKR(invoice.subtotal), valueX, y, { align: 'right' });
      y += 15;
      if (invoice.discount > 0) {
        doc.setTextColor(122, 107, 98);
        doc.text('Discount', totalsX, y);
        doc.setTextColor(47, 39, 35);
        doc.text(`-${formatLKR(invoice.discount)}`, valueX, y, { align: 'right' });
        y += 15;
      }
      doc.setTextColor(122, 107, 98);
      doc.text('Delivery', totalsX, y);
      doc.setTextColor(47, 39, 35);
      doc.text(invoice.deliveryFee === 0 ? 'Complimentary' : formatLKR(invoice.deliveryFee), valueX, y, { align: 'right' });
      y += 15;
      if (invoice.tax > 0) {
        doc.setTextColor(122, 107, 98);
        doc.text('Tax', totalsX, y);
        doc.setTextColor(47, 39, 35);
        doc.text(formatLKR(invoice.tax), valueX, y, { align: 'right' });
        y += 15;
      }
      doc.setDrawColor(229, 219, 211);
      doc.line(totalsX, y - 4, valueX, y - 4);
      y += 12;
      doc.setFontSize(11);
      doc.text('Total', totalsX, y);
      doc.text(formatLKR(invoice.total), valueX, y, { align: 'right' });
      y += 16;
      if (invoice.amountPaid > 0) {
        doc.setFontSize(8.5);
        doc.setTextColor(109, 95, 87);
        doc.text('Amount paid', totalsX, y);
        doc.text(formatLKR(invoice.amountPaid), valueX, y, { align: 'right' });
        y += 15;
      }
      const balance = Math.max(0, invoice.total - invoice.amountPaid);
      if (balance > 0) {
        doc.setTextColor(143, 90, 87);
        doc.text('Balance due', totalsX, y);
        doc.text(formatLKR(balance), valueX, y, { align: 'right' });
      }

      y = Math.max(y + 40, 720);
      doc.setDrawColor(229, 219, 211);
      doc.line(margin, y, pageWidth - margin, y);
      y += 16;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(138, 123, 113);
      const footer = doc.splitTextToSize(invoice.footerNote || settings.invoiceFooter, pageWidth - margin * 2);
      doc.text(footer, pageWidth / 2, y, { align: 'center' });
      y += footer.length * 11 + 12;
      doc.setFontSize(7);
      doc.setTextColor(182, 154, 112);
      doc.text(`${settings.brandName.toUpperCase()}  ·  ${settings.contactPhone}`, pageWidth / 2, y, { align: 'center' });

      doc.save(`${invoice.invoiceNumber}.pdf`);
      toast('Invoice PDF downloaded.');
    } catch {
      toast('Could not create the PDF. Please try again.', 'error');
    } finally {
      setDownloading(false);
    }
  }

  function share() {
    if (!phone) {
      toast('This customer does not have a valid Sri Lankan mobile number for WhatsApp.', 'error');
      return;
    }
    const message = [
      `Hello ${invoice.customerName},`,
      '',
      `Thank you for choosing ${settings.brandName}. Your invoice ${invoice.invoiceNumber} is ready.`,
      '',
      `Invoice total: ${formatLKR(invoice.total)}`,
      `Payment status: ${invoice.paymentStatus.charAt(0)}${invoice.paymentStatus.slice(1).toLowerCase()}`,
      '',
      'View and download your invoice here:',
      url,
      '',
      'Warm regards,',
      settings.brandName,
    ].join('\n');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      toast('Invoice link copied.');
    } catch {
      toast('Could not copy the link.', 'error');
    }
  }

  return (
    <div className="no-print">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={print} className="btn btn-primary btn-sm">
          <Printer className="h-3.5 w-3.5" /> Print
        </button>
        <button type="button" onClick={download} disabled={downloading} className="btn btn-ghost btn-sm">
          {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} PDF
        </button>
        {showShare && (
          <button
            type="button"
            onClick={share}
            className="btn btn-ghost btn-sm"
            title={phone ? 'Share via WhatsApp' : 'No valid Sri Lankan WhatsApp number'}
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </button>
        )}
        <button type="button" onClick={copyLink} className="btn btn-ghost btn-sm">
          <Copy className="h-3.5 w-3.5" /> Copy link
        </button>
        <div className="ml-auto flex items-center border border-line bg-paper">
          <Link
            href={basePath}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[9px] uppercase tracking-label ${variant === 'a4' ? 'bg-ink text-white' : 'text-muted'}`}
          >
            <FileText className="h-3 w-3" /> A4
          </Link>
          <Link
            href={`${basePath}?format=receipt`}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[9px] uppercase tracking-label ${variant === 'receipt' ? 'bg-ink text-white' : 'text-muted'}`}
          >
            <ReceiptText className="h-3 w-3" /> Receipt
          </Link>
        </div>
      </div>
      {!phone && showShare && (
        <p className="mt-2 text-[10px] text-muted">
          WhatsApp sharing requires a valid Sri Lankan mobile number on the invoice.
        </p>
      )}
    </div>
  );
}
