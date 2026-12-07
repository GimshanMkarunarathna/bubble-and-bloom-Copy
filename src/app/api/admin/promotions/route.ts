import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { promotionSchema } from '@/lib/validation';

function expiresAt(value: string | undefined): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T23:59:59.000Z`);
  if (Number.isNaN(date.getTime())) throw new ApiError(422, 'Please choose a valid expiry date.');
  return date;
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, promotionSchema);
    const existing = await prisma.promotion.findUnique({ where: { code: input.code } });
    if (existing) throw new ApiError(409, 'That promo code already exists.');
    const promotion = await prisma.promotion.create({
      data: {
        code: input.code,
        type: input.type,
        value: input.value,
        minSubtotal: input.minSubtotal,
        isActive: input.isActive,
        expiresAt: expiresAt(input.expiresAt),
      },
    });
    return json({ promotion }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const body = (await request.json().catch(() => null)) as { id?: string } & Record<string, unknown> | null;
    if (!body?.id || typeof body.id !== 'string') throw new ApiError(422, 'Promotion id is required.');
    const existing = await prisma.promotion.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, 'Promotion not found.');
    const input = promotionSchema.parse(body);
    const duplicate = await prisma.promotion.findUnique({ where: { code: input.code } });
    if (duplicate && duplicate.id !== existing.id) throw new ApiError(409, 'That promo code already exists.');
    const promotion = await prisma.promotion.update({
      where: { id: existing.id },
      data: {
        code: input.code,
        type: input.type,
        value: input.value,
        minSubtotal: input.minSubtotal,
        isActive: input.isActive,
        expiresAt: expiresAt(input.expiresAt),
      },
    });
    return json({ promotion });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) throw new ApiError(422, 'Promotion id is required.');
    await prisma.promotion.delete({ where: { id } });
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
