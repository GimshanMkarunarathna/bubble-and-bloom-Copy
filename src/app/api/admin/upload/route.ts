import path from 'node:path';
import sharp from 'sharp';
import { requireAdminApi } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin, errorResponse, json, ApiError } from '@/lib/security';

export const runtime = 'nodejs';

const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

function sanitizeFilename(raw: string, ext: string): string {
  const base = path
    .basename(raw || `image.${ext}`)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  if (!base) return `upload-${Date.now()}.${ext}`;
  return base.includes('.') ? base : `${base}.${ext}`;
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdminApi();
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) throw new ApiError(422, 'Please choose an image file.');
    const ext = MIME_EXT[file.type];
    if (!ext) throw new ApiError(422, 'Please upload a JPG, PNG, WebP or AVIF image.');
    if (file.size === 0) throw new ApiError(422, 'The selected image file is empty.');
    if (file.size > 6 * 1024 * 1024) throw new ApiError(413, 'Images must be smaller than 6MB.');

    const buffer = Buffer.from(await file.arrayBuffer());
    let width: number | null = null;
    let height: number | null = null;
    try {
      const meta = await sharp(buffer).metadata();
      width = typeof meta.width === 'number' ? meta.width : null;
      height = typeof meta.height === 'number' ? meta.height : null;
    } catch {
      throw new ApiError(422, 'Could not read image data. Please upload a valid JPG, PNG, WebP or AVIF image.');
    }

    const filename = sanitizeFilename(file.name, ext);
    const asset = await prisma.mediaAsset.create({
      data: {
        filename,
        mimeType: file.type,
        size: buffer.byteLength,
        width,
        height,
        dataBase64: buffer.toString('base64'),
        createdById: admin.id,
      },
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

    return json(
      {
        id: asset.id,
        url: `/api/media/${asset.id}`,
        filename: asset.filename,
        mimeType: asset.mimeType,
        size: asset.size,
        width: asset.width,
        height: asset.height,
        createdAt: asset.createdAt,
      },
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
