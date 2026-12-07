import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { changeOrderStatus, updateOrderPayment } from '@/lib/orders';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { orderUpdateSchema } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdminApi();
    const { id } = await params;
    const input = await readJson(request, orderUpdateSchema);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new ApiError(404, 'Order not found.');

    if (input.status && input.status !== order.status) {
      await changeOrderStatus(id, input.status, input.note, admin.name);
    } else if (input.note) {
      await prisma.orderStatusHistory.create({
        data: { orderId: id, status: order.status, note: input.note, createdBy: admin.name },
      });
    }

    if (input.paymentStatus) {
      await updateOrderPayment(id, input.paymentStatus, input.paymentMethod, admin.name);
    } else if (input.paymentMethod) {
      await prisma.order.update({ where: { id }, data: { paymentMethod: input.paymentMethod } });
    }

    if (input.customerNotes !== undefined) {
      await prisma.order.update({ where: { id }, data: { notes: input.customerNotes || null } });
    }

    const updated = await prisma.order.findUnique({ where: { id }, include: { items: true, history: true } });
    return json({ order: updated });
  } catch (error) {
    return errorResponse(error);
  }
}
