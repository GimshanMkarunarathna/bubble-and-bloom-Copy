import { prisma } from '@/lib/prisma';
import { hashPassword, requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { adminCustomerSchema } from '@/lib/validation';
import { normalizeSriLankanPhone } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, adminCustomerSchema);
    const phone = input.phone ? normalizeSriLankanPhone(input.phone) || input.phone : null;
    const whatsapp = input.whatsapp ? normalizeSriLankanPhone(input.whatsapp) || input.whatsapp : null;
    const email = input.email || null;
    if (email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new ApiError(409, 'A customer with this email already exists.');
    }
    if (phone) {
      const existing = await prisma.user.findUnique({ where: { phone } });
      if (existing) throw new ApiError(409, 'A customer with this phone number already exists.');
    }
    const customer = await prisma.user.create({
      data: {
        name: input.name,
        email,
        phone,
        whatsapp,
        notes: input.notes || null,
        passwordHash: input.password ? await hashPassword(input.password) : null,
        role: 'CUSTOMER',
      },
      select: { id: true, name: true },
    });
    return json({ customer }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
