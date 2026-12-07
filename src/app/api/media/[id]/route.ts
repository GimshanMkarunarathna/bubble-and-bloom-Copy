import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!id || id.length > 100 || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    select: {
      mimeType: true,
      dataBase64: true,
      filename: true,
    },
  });

  if (!asset || !ALLOWED_MIME.has(asset.mimeType)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const body = Buffer.from(asset.dataBase64, 'base64');
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': asset.mimeType,
      'Content-Length': String(body.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
