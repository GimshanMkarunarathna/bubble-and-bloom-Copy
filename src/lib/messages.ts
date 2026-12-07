import { PAYMENT_STATUS_LABEL } from '@/lib/constants';
import { formatLKR } from '@/lib/money';

type InvoiceMessageInput = {
  customerName: string;
  invoiceNumber: string;
  total: number;
  paymentStatus: keyof typeof PAYMENT_STATUS_LABEL;
  url: string;
  brandName: string;
};

export function buildInvoiceMessage({
  customerName,
  invoiceNumber,
  total,
  paymentStatus,
  url,
  brandName,
}: InvoiceMessageInput): string {
  return [
    `Hello ${customerName},`,
    '',
    `Thank you for choosing ${brandName}. Your invoice ${invoiceNumber} is ready.`,
    '',
    `Invoice total: ${formatLKR(total)}`,
    `Payment status: ${PAYMENT_STATUS_LABEL[paymentStatus]}`,
    '',
    'View and download your invoice here:',
    url,
    '',
    `Warm regards,`,
    brandName,
  ].join('\n');
}

type OrderMessageInput = {
  customerName: string;
  orderNumber: string;
  statusLabel: string;
  total: number;
  trackingUrl: string;
  brandName: string;
};

export function buildOrderMessage({
  customerName,
  orderNumber,
  statusLabel,
  total,
  trackingUrl,
  brandName,
}: OrderMessageInput): string {
  return [
    `Hello ${customerName},`,
    '',
    `A little update on order ${orderNumber} from ${brandName}.`,
    '',
    `Status: ${statusLabel}`,
    `Order total: ${formatLKR(total)}`,
    '',
    'Track your order here:',
    trackingUrl,
    '',
    `Warm regards,`,
    brandName,
  ].join('\n');
}
