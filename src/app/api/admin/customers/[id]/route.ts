import { prisma } from '@/lib/prisma';
import { hashPassword, requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { adminCustomerSchema } from '@/lib/validation';
import { normalizeSriLankanPhone } from '@/lib/phone';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const { id } = await params;
    const input = await readJson(request, adminCustomerSchema);
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing || existing.role !== 'CUSTOMER') throw new ApiError(404, 'Customer not found.');
    const phone = input.phone ? normalizeSriLankanPhone(input.phone) || input.phone : null;
    const whatsapp = input.whatsapp ? normalizeSriLankanPhone(input.whatsapp) || input.whatsapp : null;
    const email = input.email || null;

    if (email && email !== existing.email) {
      const duplicate = await prisma.user.findUnique({ where: { email } });
      if (duplicate) throw new ApiError(409, 'Another customer already uses this email.');
    }
    if (phone && phone !== existing.phone) {
      const duplicate = await prisma.user.findUnique({ where: { phone } });
      if (duplicate) throw new ApiError(409, 'Another customer already uses this phone number.');
    }

    const customer = await prisma.user.update({
      where: { id },
      data: {
        name: input.name,
        email,
        phone,
        whatsapp,
        notes: input.notes || null,
        ...(input.password ? { passwordHash: await hashPassword(input.password) } : {}),
      },
      select: { id: true, name: true },
    });
    return json({ customer });
  } catch (error) {
    return errorResponse(error);
  }
}
