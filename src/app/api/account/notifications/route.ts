import { getCurrentCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ApiError, assertSameOrigin, errorResponse, json } from '@/lib/security';

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const customer = await getCurrentCustomer();
    if (!customer) throw new ApiError(401, 'Please sign in.');
    const body = await request.json().catch(() => ({}));
    const id = typeof body.id === 'string' ? body.id : null;
    if (id) {
      await prisma.notification.updateMany({ where: { id, userId: customer.id }, data: { isRead: true } });
    } else {
      await prisma.notification.updateMany({ where: { userId: customer.id, isRead: false }, data: { isRead: true } });
    }
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
