import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { toDateInput } from '@/lib/utils';
import { InvoiceEditor, type InvoiceInitial } from '@/components/admin/InvoiceEditor';

export const dynamic = 'force-dynamic';

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; customer?: string }>;
}) {
  await requireAdmin();
  const { order: orderId, customer: customerId } = await searchParams;
  const [settings, customers, products, order, customer] = await Promise.all([
    getSettings(),
    prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      orderBy: { name: 'asc' },
      include: { addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }], take: 1 } },
    }),
    prisma.product.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true, price: true, sku: true } }),
    orderId
      ? prisma.order.findUnique({ where: { id: orderId }, include: { items: true } })
      : Promise.resolve(null),
    customerId ? prisma.user.findUnique({ where: { id: customerId }, include: { addresses: { take: 1 } } }) : Promise.resolve(null),
  ]);

  let initial: InvoiceInitial = {
    orderId: null,
    customerId: customer?.id || '',
    customerName: customer?.name || '',
    customerPhone: customer?.phone || '',
    customerEmail: customer?.email || '',
    customerAddress: customer?.addresses[0]
      ? `${customer.addresses[0].line1}${customer.addresses[0].line2 ? `, ${customer.addresses[0].line2}` : ''}, ${customer.addresses[0].city}`
      : '',
    items: [],
    discount: 0,
    deliveryFee: settings.deliveryFee,
    amountPaid: 0,
    paymentMethod: settings.paymentMethods[0] || '',
    notes: '',
    footerNote: settings.invoiceFooter,
    dueDate: '',
    issuedAt: toDateInput(new Date()),
  };

  if (order) {
    initial = {
      orderId: order.id,
      customerId: order.userId || '',
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail || '',
      customerAddress: `${order.addressLine1}${order.addressLine2 ? `, ${order.addressLine2}` : ''}, ${order.city}${order.district ? `, ${order.district}` : ''}`,
      items: order.items.map((item) => ({
        productId: item.productId || '',
        name: item.name,
        description: Array.isArray(item.options)
          ? (item.options as { name: string; value: string }[]).map((option) => `${option.name}: ${option.value}`).join(' · ')
          : '',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      discount: order.discount,
      deliveryFee: order.deliveryFee,
      amountPaid: order.paymentStatus === 'PAID' ? order.total : 0,
      paymentMethod: order.paymentMethod || settings.paymentMethods[0] || '',
      notes: order.notes || '',
      footerNote: settings.invoiceFooter,
      dueDate: '',
      issuedAt: toDateInput(new Date()),
    };
  }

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
      initial={initial}
    />
  );
}
