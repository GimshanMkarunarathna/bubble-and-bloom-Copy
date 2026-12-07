import { getCurrentCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { addressSchema } from '@/lib/validation';
import { normalizeSriLankanPhone } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const customer = await getCurrentCustomer();
    if (!customer) throw new ApiError(401, 'Please sign in.');
    const input = await readJson(request, addressSchema);
    const phone = normalizeSriLankanPhone(input.phone) || input.phone;
    const count = await prisma.address.count({ where: { userId: customer.id } });
    const isDefault = input.isDefault || count === 0;

    const address = await prisma.$transaction(async (tx) => {
      if (isDefault) await tx.address.updateMany({ where: { userId: customer.id }, data: { isDefault: false } });
      return tx.address.create({
        data: {
          userId: customer.id,
          label: input.label,
          line1: input.line1,
          line2: input.line2 || null,
          city: input.city,
          district: input.district || null,
          postalCode: input.postalCode || null,
          phone,
          isDefault,
        },
      });
    });
    return json({ address }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
