import { getCurrentCustomer, hashPassword, verifyPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { profileSchema } from '@/lib/validation';
import { normalizeSriLankanPhone } from '@/lib/phone';

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const customer = await getCurrentCustomer();
    if (!customer) throw new ApiError(401, 'Please sign in.');
    const input = await readJson(request, profileSchema);
    const phone = input.phone ? normalizeSriLankanPhone(input.phone) : null;
    const whatsapp = input.whatsapp ? normalizeSriLankanPhone(input.whatsapp) : null;
    if (input.phone && !phone) throw new ApiError(422, 'Please enter a valid Sri Lankan mobile number.');
    if (input.whatsapp && !whatsapp) throw new ApiError(422, 'Please enter a valid Sri Lankan WhatsApp number.');

    let passwordHash: string | undefined;
    if (input.newPassword) {
      if (!customer.passwordHash || !input.currentPassword) {
        throw new ApiError(422, 'Please enter your current password.');
      }
      const valid = await verifyPassword(input.currentPassword, customer.passwordHash);
      if (!valid) throw new ApiError(422, 'Your current password is incorrect.');
      passwordHash = await hashPassword(input.newPassword);
    }

    const existingPhone = phone
      ? await prisma.user.findFirst({ where: { phone, id: { not: customer.id } } })
      : null;
    if (existingPhone) throw new ApiError(409, 'This phone number is already in use.');

    const user = await prisma.user.update({
      where: { id: customer.id },
      data: {
        name: input.name,
        phone,
        whatsapp,
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: { id: true, name: true, email: true, phone: true, whatsapp: true },
    });
    return json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}
