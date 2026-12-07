import { getCurrentCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { addressSchema } from '@/lib/validation';
import { normalizeSriLankanPhone } from '@/lib/phone';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const customer = await getCurrentCustomer();
    if (!customer) throw new ApiError(401, 'Please sign in.');
    const { id } = await params;
    const input = await readJson(request, addressSchema);
    const existing = await prisma.address.findFirst({ where: { id, userId: customer.id } });
    if (!existing) return json({ error: 'Address not found.' }, 404);

    const phone = normalizeSriLankanPhone(input.phone) || input.phone;
    const address = await prisma.$transaction(async (tx) => {
      if (input.isDefault) {
        await tx.address.updateMany({ where: { userId: customer.id }, data: { isDefault: false } });
      }
      return tx.address.update({
        where: { id },
        data: {
          label: input.label,
          line1: input.line1,
          line2: input.line2 || null,
          city: input.city,
          district: input.district || null,
          postalCode: input.postalCode || null,
          phone,
          isDefault: input.isDefault ?? existing.isDefault,
        },
      });
    });
    return json({ address });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const customer = await getCurrentCustomer();
    if (!customer) throw new ApiError(401, 'Please sign in.');
    const { id } = await params;
    const existing = await prisma.address.findFirst({ where: { id, userId: customer.id } });
    if (!existing) return json({ error: 'Address not found.' }, 404);
    await prisma.address.delete({ where: { id } });
    if (existing.isDefault) {
      const next = await prisma.address.findFirst({ where: { userId: customer.id }, orderBy: { createdAt: 'asc' } });
      if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
