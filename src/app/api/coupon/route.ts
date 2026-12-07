import { prisma } from '@/lib/prisma';
import { assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { couponSchema } from '@/lib/validation';
import { formatLKR } from '@/lib/money';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, couponSchema);
    const promo = await prisma.promotion.findUnique({ where: { code: input.code.trim().toUpperCase() } });
    if (!promo || !promo.isActive || (promo.expiresAt && promo.expiresAt < new Date())) {
      return json({ error: 'This promo code is not valid or has expired.' }, 422);
    }
    if (input.subtotal < promo.minSubtotal) {
      return json({ error: `This code requires a minimum order of ${formatLKR(promo.minSubtotal)}.` }, 422);
    }
    const discount =
      promo.type === 'PERCENT'
        ? Math.round((input.subtotal * Math.min(promo.value, 100)) / 100)
        : Math.min(promo.value, input.subtotal);
    return json({
      code: promo.code,
      discount,
      label: promo.type === 'PERCENT' ? `${promo.value}% off` : `${formatLKR(promo.value)} off`,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
