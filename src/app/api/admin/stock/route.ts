import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { stockAdjustSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, stockAdjustSchema);
    const product = await prisma.product.findUnique({ where: { id: input.productId } });
    if (!product) throw new ApiError(404, 'Product not found.');
    if (product.stock + input.delta < 0) {
      throw new ApiError(422, `Cannot reduce stock below zero. Current stock is ${product.stock}.`);
    }
    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.product.update({
        where: { id: product.id },
        data: { stock: { increment: input.delta } },
      });
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          delta: input.delta,
          reason: 'Manual adjustment',
          note: input.note || null,
        },
      });
      return next;
    });
    return json({ product: { id: updated.id, stock: updated.stock } });
  } catch (error) {
    return errorResponse(error);
  }
}
