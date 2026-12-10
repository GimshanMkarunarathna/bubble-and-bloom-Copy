import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const [categories, mediaAssets] = await Promise.all([
      prisma.category.count(),
      prisma.mediaAsset.count().catch(() => null),
    ]);
    return NextResponse.json({
      ok: true,
      database: 'connected',
      categories,
      mediaAssetReady: mediaAssets !== null,
    });
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error ? String((error as { code?: unknown }).code) : undefined;
    console.error('[health]', code || 'DB_ERROR');
    return NextResponse.json(
      {
        ok: false,
        database: code === 'P2021' || code === 'P2022' ? 'schema_pending' : 'unavailable',
        code: code || null,
      },
      { status: 503 },
    );
  }
}
