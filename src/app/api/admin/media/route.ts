import { requireAdminApi } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { errorResponse, json } from '@/lib/security';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdminApi();
    const assets = await prisma.mediaAsset.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        filename: true,
        mimeType: true,
        size: true,
        width: true,
        height: true,
        createdAt: true,
      },
    });
    return json({
      assets: assets.map((asset) => ({
        ...asset,
        url: `/api/media/${asset.id}`,
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
