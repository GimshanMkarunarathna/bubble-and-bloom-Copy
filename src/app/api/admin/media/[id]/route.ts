import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json } from '@/lib/security';
import { getSettings } from '@/lib/settings';
import { readWebsiteImageRegistry } from '@/lib/website-images';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const { id } = await context.params;

    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      select: { id: true, filename: true },
    });
    if (!asset) throw new ApiError(404, 'Image not found.');

    const assetUrl = `/api/media/${asset.id}`;
    const registry = await readWebsiteImageRegistry();
    const settings = await getSettings();

    const usedBy: string[] = [];
    for (const slot of Object.values(registry.draft)) {
      if (slot?.url === assetUrl) usedBy.push('Website image manager (draft)');
    }
    for (const slot of Object.values(registry.published)) {
      if (slot?.url === assetUrl) usedBy.push('Live storefront image slot');
    }
    if (settings.logoUrl === assetUrl) usedBy.push('Studio logo');

    const [category, productImage] = await Promise.all([
      prisma.category.findFirst({ where: { image: assetUrl }, select: { name: true } }),
      prisma.productImage.findFirst({
        where: { url: assetUrl },
        select: { product: { select: { name: true } } },
      }),
    ]);
    if (category) usedBy.push(`Category: ${category.name}`);
    if (productImage?.product) usedBy.push(`Product: ${productImage.product.name}`);

    if (usedBy.length > 0) {
      throw new ApiError(
        409,
        `This image is still in use (${[...new Set(usedBy)].join(', ')}). Remove or replace it there first.`,
      );
    }

    await prisma.mediaAsset.delete({ where: { id: asset.id } });
    revalidatePath('/', 'layout');
    return json({ ok: true, id: asset.id });
  } catch (error) {
    return errorResponse(error);
  }
}
