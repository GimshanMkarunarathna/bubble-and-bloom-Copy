import { randomBytes } from 'node:crypto';
import type { OrderStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { ApiError } from '@/lib/security';
import { ORDER_STATUS_LABEL } from '@/lib/constants';
import { formatLKR } from '@/lib/money';
import type { z } from 'zod';
import type { checkoutSchema } from '@/lib/validation';

type CheckoutInput = z.infer<typeof checkoutSchema>;

export const DELIVERY_STATUSES: OrderStatus[] = [
  'CONFIRMED',
  'PREPARING',
  'READY_FOR_DELIVERY',
  'DISPATCHED',
  'DELIVERED',
];

async function nextCounter(key: string): Promise<number> {
  const row = await prisma.counter.upsert({
    where: { key },
    update: { value: { increment: 1 } },
    create: { key, value: 1 },
  });
  return row.value;
}

export async function nextOrderNumber(): Promise<string> {
  const seq = await nextCounter('order');
  return `BB-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`;
}

export function deliveryFeeFor(subtotalAfterDiscount: number, settings: Awaited<ReturnType<typeof getSettings>>) {
  if (settings.freeDeliveryThreshold > 0 && subtotalAfterDiscount >= settings.freeDeliveryThreshold) return 0;
  return settings.deliveryFee;
}

async function resolveCustomerId(
  tx: Prisma.TransactionClient,
  input: CheckoutInput,
  userId: string | null,
): Promise<string | null> {
  if (userId) return userId;

  const phone = input.customerPhone;
  const email = input.customerEmail?.trim().toLowerCase() || null;

  const byPhone = await tx.user.findFirst({ where: { phone, role: 'CUSTOMER' } });
  if (byPhone) {
    if (byPhone.passwordHash) return null; // never attach guest orders to a registered account silently
    await tx.user.update({
      where: { id: byPhone.id },
      data: { name: input.customerName, whatsapp: input.customerWhatsapp || byPhone.whatsapp },
    });
    return byPhone.id;
  }

  if (email) {
    const byEmail = await tx.user.findFirst({ where: { email, role: 'CUSTOMER' } });
    if (byEmail) return byEmail.passwordHash ? null : byEmail.id;
  }

  const guest = await tx.user.create({
    data: {
      name: input.customerName,
      phone,
      email,
      whatsapp: input.customerWhatsapp || null,
      role: 'CUSTOMER',
    },
  });
  return guest.id;
}

export async function createOrder(input: CheckoutInput, userId: string | null) {
  const settings = await getSettings();
  const productIds = [...new Set(input.items.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    include: { options: true, images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
  });
  const productMap = new Map(products.map((product) => [product.id, product]));

  const lines: Prisma.OrderItemCreateWithoutOrderInput[] = [];
  let subtotal = 0;

  for (const item of input.items) {
    const product = productMap.get(item.productId);
    if (!product) throw new ApiError(409, 'One of the products in your cart is no longer available.');
    if (product.stock < item.quantity) {
      throw new ApiError(409, `${product.name} only has ${product.stock} left in stock.`);
    }

    const chosen: { name: string; value: string }[] = [];
    for (const option of product.options) {
      const provided = item.options.find((entry) => entry.name === option.name)?.value?.trim();
      if (option.required && !provided) {
        throw new ApiError(422, `Please choose ${option.name} for ${product.name}.`);
      }
      if (!provided) continue;
      if (option.type === 'select' && option.values) {
        const allowed = option.values.split(',').map((value) => value.trim()).filter(Boolean);
        if (!allowed.includes(provided)) {
          throw new ApiError(422, `The selected ${option.name} is not available for ${product.name}.`);
        }
      }
      chosen.push({ name: option.name, value: provided });
    }

    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    lines.push({
      product: { connect: { id: product.id } },
      name: product.name,
      unitPrice: product.price,
      costPrice: product.costPrice ?? null,
      quantity: item.quantity,
      options: chosen.length ? chosen : undefined,
      personalization: item.personalization || null,
      lineTotal,
    });
  }

  let discount = 0;
  let promoCode: string | null = null;
  if (input.promoCode) {
    const code = input.promoCode.trim().toUpperCase();
    const promo = await prisma.promotion.findUnique({ where: { code } });
    const now = new Date();
    if (!promo || !promo.isActive || (promo.expiresAt && promo.expiresAt < now)) {
      throw new ApiError(422, 'This promo code is not valid.');
    }
    if (subtotal < promo.minSubtotal) {
      throw new ApiError(422, `This code requires a minimum order of ${formatLKR(promo.minSubtotal)}.`);
    }
    discount =
      promo.type === 'PERCENT'
        ? Math.round((subtotal * Math.min(promo.value, 100)) / 100)
        : Math.min(promo.value, subtotal);
    promoCode = promo.code;
  }

  const elseSubtotal = subtotal - discount;
  const deliveryFee = deliveryFeeFor(elseSubtotal, settings);
  const tax = Math.round((elseSubtotal * settings.taxRate) / 100);
  const total = elseSubtotal + deliveryFee + tax;

  const deliveryDate = input.deliveryDate ? new Date(`${input.deliveryDate}T12:00:00.000Z`) : null;
  if (deliveryDate && Number.isNaN(deliveryDate.getTime())) {
    throw new ApiError(422, 'Please choose a valid delivery date.');
  }

  const orderNumber = await nextOrderNumber();
  const publicToken = randomBytes(24).toString('hex');

  return prisma.$transaction(async (tx) => {
    const customerId = await resolveCustomerId(tx, input, userId);

    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: customerId,
        customerName: input.customerName,
        customerEmail: input.customerEmail || null,
        customerPhone: input.customerPhone,
        customerWhatsapp: input.customerWhatsapp || null,
        recipientName: input.recipientName,
        recipientPhone: input.recipientPhone || null,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2 || null,
        city: input.city,
        district: input.district || null,
        postalCode: input.postalCode || null,
        deliveryDate,
        giftMessage: input.giftMessage || null,
        instructions: input.instructions || null,
        subtotal,
        discount,
        deliveryFee,
        tax,
        total,
        paymentMethod: input.paymentMethod,
        promoCode,
        publicToken,
        items: { create: lines },
        history: {
          create: {
            status: 'PENDING',
            note: 'Order placed',
            createdBy: customerId ? 'customer' : 'guest',
          },
        },
      },
    });

    if (customerId) {
      await tx.notification.create({
        data: {
          userId: customerId,
          orderId: created.id,
          type: 'ORDER_CONFIRMATION',
          title: 'Order received',
          message: `Your order ${orderNumber} for ${formatLKR(total)} has been received. We'll confirm it shortly.`,
        },
      });
    }

    if (settings.stockPolicy === 'on_order') {
      for (const item of lines) {
        const productId = item.product?.connect?.id;
        if (!productId) continue;
        const updated = await tx.product.updateMany({
          where: { id: productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new ApiError(409, 'Stock changed while placing your order. Please try again.');
        }
        await tx.stockMovement.create({
          data: {
            productId,
            delta: -item.quantity,
            reason: 'Order placed',
            orderId: created.id,
          },
        });
      }
      await tx.order.update({ where: { id: created.id }, data: { stockDeducted: true } });
      created.stockDeducted = true;
    }

    return created;
  });
}

export async function changeOrderStatus(
  orderId: string,
  status: OrderStatus,
  note: string | undefined,
  adminName: string,
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, user: true },
    });
    if (!order) throw new ApiError(404, 'Order not found.');
    if (order.status === status && !note) return order;

    let stockDeducted = order.stockDeducted;

    if (status === 'CANCELLED' && stockDeducted) {
      for (const item of order.items) {
        if (!item.productId) continue;
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            delta: item.quantity,
            reason: 'Order cancelled',
            orderId: order.id,
          },
        });
      }
      stockDeducted = false;
    } else if (status !== 'CANCELLED' && DELIVERY_STATUSES.includes(status) && !stockDeducted) {
      for (const item of order.items) {
        if (!item.productId) continue;
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new ApiError(409, `Not enough stock to confirm this order. Restock the item first.`);
        }
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            delta: -item.quantity,
            reason: `Order ${ORDER_STATUS_LABEL[status].toLowerCase()}`,
            orderId: order.id,
          },
        });
      }
      stockDeducted = true;
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status, stockDeducted },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status,
        note: note || `Status changed to ${ORDER_STATUS_LABEL[status]}`,
        createdBy: adminName,
      },
    });

    if (order.userId) {
      await tx.notification.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          type: 'ORDER_STATUS',
          title: `Order ${ORDER_STATUS_LABEL[status]}`,
          message: `Order ${order.orderNumber} is now ${ORDER_STATUS_LABEL[status].toLowerCase()}.`,
        },
      });
    }

    return updated;
  });
}

export async function updateOrderPayment(
  orderId: string,
  paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED',
  paymentMethod: string | undefined,
  adminName: string,
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new ApiError(404, 'Order not found.');
    const updated = await tx.order.update({
      where: { id: orderId },
      data: { paymentStatus, paymentMethod: paymentMethod || order.paymentMethod },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: order.status,
        note: `Payment status updated to ${paymentStatus.toLowerCase()}`,
        createdBy: adminName,
      },
    });
    if (order.userId) {
      await tx.notification.create({
        data: {
          userId: order.userId,
          orderId,
          type: 'PAYMENT_STATUS',
          title: 'Payment status updated',
          message: `Payment for order ${order.orderNumber} is now ${paymentStatus.toLowerCase()}.`,
        },
      });
    }
    return updated;
  });
}
