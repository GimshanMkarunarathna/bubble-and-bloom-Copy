import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { requireAdminApi } from '@/lib/auth';
import { assertSameOrigin, errorResponse, json, ApiError } from '@/lib/security';

export const runtime = 'nodejs';

const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) throw new ApiError(422, 'Please choose an image file.');
    const ext = MIME_EXT[file.type];
    if (!ext) throw new ApiError(422, 'Please upload a JPG, PNG, WebP or AVIF image.');
    if (file.size > 6 * 1024 * 1024) throw new ApiError(413, 'Images must be smaller than 6MB.');

    const folder = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(folder, { recursive: true });
    const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
    await writeFile(path.join(folder, name), Buffer.from(await file.arrayBuffer()));
    return json({ url: `/uploads/${name}` }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
