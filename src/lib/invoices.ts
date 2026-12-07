import { randomBytes } from 'node:crypto';
import type { PaymentStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { ApiError } from '@/lib/security';
import type { z } from 'zod';
import type { invoiceSchema } from '@/lib/validation';

type InvoiceInput = z.infer<typeof invoiceSchema>;

async function nextCounter(key: string): Promise<number> {
  const row = await prisma.counter.upsert({
    where: { key },
    update: { value: { increment: 1 } },
    create: { key, value: 1 },
  });
  return row.value;
}

export async function nextInvoiceNumber(): Promise<string> {
  const seq = await nextCounter('invoice');
  return `BB-INV-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`;
}

export function paymentStatusFor(total: number, amountPaid: number): PaymentStatus {
  if (total <= 0) return 'PAID';
  if (amountPaid <= 0) return 'UNPAID';
  if (amountPaid >= total) return 'PAID';
  return 'PARTIAL';
}

function computeInvoice(input: InvoiceInput, taxRate: number) {
  const items = input.items.map((item) => ({
    productId: item.productId || null,
    name: item.name,
    description: item.description || null,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.quantity * item.unitPrice,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = Math.min(input.discount || 0, subtotal);
  const deliveryFee = input.deliveryFee || 0;
  const tax = Math.round(((subtotal - discount) * taxRate) / 100);
  const total = subtotal - discount + deliveryFee + tax;
  const amountPaid = Math.min(input.amountPaid || 0, total);
  return {
    items,
    subtotal,
    discount,
    deliveryFee,
    tax,
    total,
    amountPaid,
    paymentStatus: paymentStatusFor(total, amountPaid),
  };
}

function parseDate(value: string | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new ApiError(422, 'Please enter a valid date.');
  return date;
}

async function resolveInvoiceCustomer(tx: Prisma.TransactionClient, input: InvoiceInput): Promise<string | null> {
  if (input.customerId) {
    const existing = await tx.user.findUnique({ where: { id: input.customerId } });
    if (existing) return existing.id;
  }
  const byPhone = await tx.user.findFirst({ where: { phone: input.customerPhone } });
  if (byPhone) return byPhone.id;

  const email = input.customerEmail || null;
  if (email) {
    const byEmail = await tx.user.findFirst({ where: { email } });
    if (byEmail) return byEmail.id;
  }

  const created = await tx.user.create({
    data: {
      name: input.customerName,
      phone: input.customerPhone,
      email,
      role: 'CUSTOMER',
    },
  });
  return created.id;
}

export async function createInvoice(input: InvoiceInput, adminId: string) {
  const settings = await getSettings();
  const computed = computeInvoice(input, settings.taxRate);
  const invoiceNumber = await nextInvoiceNumber();
  const publicToken = randomBytes(24).toString('hex');
  const issuedAt = parseDate(input.issuedAt, new Date());
  const dueDate = input.dueDate ? parseDate(input.dueDate, new Date()) : null;

  if (input.orderId) {
    const order = await prisma.order.findUnique({ where: { id: input.orderId } });
    if (!order) throw new ApiError(404, 'Linked order not found.');
  }

  return prisma.$transaction(async (tx) => {
    const customerId = await resolveInvoiceCustomer(tx, input);
    return tx.invoice.create({
      data: {
        invoiceNumber,
        orderId: input.orderId || null,
        customerId,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        customerAddress: input.customerAddress || null,
        ...computed,
        paymentMethod: input.paymentMethod || null,
        notes: input.notes || null,
        footerNote: input.footerNote || settings.invoiceFooter,
        issuedAt,
        dueDate,
        publicToken,
        createdById: adminId,
        items: { create: computed.items },
      },
      include: { items: true },
    });
  });
}

function snapshot(invoice: {
  invoiceNumber: string;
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
  issuedAt: Date;
  dueDate: Date | null;
  updatedAt: Date;
  items: { name: string; description: string | null; quantity: number; unitPrice: number; lineTotal: number }[];
}) {
  return {
    invoiceNumber: invoice.invoiceNumber,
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
    issuedAt: invoice.issuedAt.toISOString(),
    dueDate: invoice.dueDate?.toISOString() ?? null,
    updatedAt: invoice.updatedAt.toISOString(),
    items: invoice.items.map((item) => ({
      name: item.name,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  };
}

export async function updateInvoice(invoiceId: string, input: InvoiceInput, adminId: string) {
  const settings = await getSettings();
  const existing = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { items: true },
  });
  if (!existing) throw new ApiError(404, 'Invoice not found.');

  const computed = computeInvoice(input, settings.taxRate);
  const issuedAt = parseDate(input.issuedAt, existing.issuedAt);
  const dueDate = input.dueDate ? parseDate(input.dueDate, new Date()) : null;
  const before = snapshot(existing);

  return prisma.$transaction(async (tx) => {
    const customerId = await resolveInvoiceCustomer(tx, input);
    await tx.invoiceRevision.create({
      data: { invoiceId, snapshot: before, editedById: adminId },
    });
    await tx.invoiceItem.deleteMany({ where: { invoiceId } });
    return tx.invoice.update({
      where: { id: invoiceId },
      data: {
        customerId,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        customerAddress: input.customerAddress || null,
        paymentMethod: input.paymentMethod || null,
        notes: input.notes || null,
        footerNote: input.footerNote || settings.invoiceFooter,
        issuedAt,
        dueDate,
        ...computed,
        items: { create: computed.items },
      },
      include: { items: true },
    });
  });
}

export function invoicePublicUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}/invoice/${token}`;
}

export function orderPublicUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}/order/${token}`;
}
