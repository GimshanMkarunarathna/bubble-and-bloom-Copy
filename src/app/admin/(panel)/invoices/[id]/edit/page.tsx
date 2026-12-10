import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { toDateInput } from '@/lib/utils';
import { InvoiceEditor } from '@/components/admin/InvoiceEditor';

export const dynamic = 'force-dynamic';

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [settings, invoice, customers, products] = await Promise.all([
    getSettings(),
    prisma.invoice.findUnique({ where: { id }, include: { items: { orderBy: { id: 'asc' } } } }),
    prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      orderBy: { name: 'asc' },
      include: { addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }], take: 1 } },
    }),
    prisma.product.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true, price: true, sku: true } }),
  ]);
  if (!invoice) notFound();

  return (
    <InvoiceEditor
      customers={customers.map((entry) => ({
        id: entry.id,
        name: entry.name,
        phone: entry.phone,
        email: entry.email,
        address: entry.addresses[0]
          ? `${entry.addresses[0].line1}${entry.addresses[0].line2 ? `, ${entry.addresses[0].line2}` : ''}, ${entry.addresses[0].city}`
          : null,
      }))}
      products={products}
      settings={{ taxRate: settings.taxRate, paymentMethods: settings.paymentMethods, invoiceFooter: settings.invoiceFooter }}
      initial={{
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        orderId: invoice.orderId,
        customerId: invoice.customerId,
        customerName: invoice.customerName,
        customerPhone: invoice.customerPhone,
        customerEmail: invoice.customerEmail || '',
        customerAddress: invoice.customerAddress || '',
        items: invoice.items.map((item) => ({
          productId: item.productId || '',
          name: item.name,
          description: item.description || '',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        discount: invoice.discount,
        deliveryFee: invoice.deliveryFee,
        amountPaid: invoice.amountPaid,
        paymentMethod: invoice.paymentMethod || '',
        notes: invoice.notes || '',
        footerNote: invoice.footerNote || '',
        dueDate: toDateInput(invoice.dueDate),
        issuedAt: toDateInput(invoice.issuedAt),
      }}
    />
  );
}
