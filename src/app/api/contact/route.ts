import { prisma } from '@/lib/prisma';
import { assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { contactSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, contactSchema);
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          type: 'CONTACT_MESSAGE',
          title: `New enquiry from ${input.name}`,
          message: `${input.email}${input.phone ? ` · ${input.phone}` : ''}${input.occasion ? ` · ${input.occasion}` : ''}\n\n${input.message}`,
        })),
      });
    }
    return json({ ok: true }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
