import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { assertSameOrigin, errorResponse, json } from '@/lib/security';

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdminApi();
    await prisma.notification.updateMany({
      where: { userId: admin.id, type: 'CONTACT_MESSAGE', isRead: false },
      data: { isRead: true },
    });
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
