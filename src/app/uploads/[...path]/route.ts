import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

/**
 * Serve admin-uploaded files at runtime. Next.js only copies files that exist
 * in `public` at build time, so uploads need a dynamic handler in production.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const root = path.join(process.cwd(), 'public', 'uploads');
  const target = path.resolve(root, ...(segments || []));

  if (!target.startsWith(`${root}${path.sep}`)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const info = await stat(target).catch(() => null);
  if (!info?.isFile()) {
    return new NextResponse('Not found', { status: 404 });
  }

  const data = await readFile(target);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Content-Length': String(info.size),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      // Uploads are never HTML documents. This neutralises scripts if a legacy
      // SVG is opened directly while still allowing normal image rendering.
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
