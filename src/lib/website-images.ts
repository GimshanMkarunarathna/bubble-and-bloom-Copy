import fs from 'node:fs/promises';
import path from 'node:path';
import type { Prisma } from '@prisma/client';
import sharp from 'sharp';
import { prisma } from '@/lib/prisma';
import {
  WEBSITE_IMAGE_SLOTS,
  type ResolvedSlotState,
  type StoredImageSlotValue,
} from '@/lib/website-image-catalog';

export {
  WEBSITE_IMAGE_SECTIONS,
  WEBSITE_IMAGE_SLOTS,
  type ImageSlotDefinition,
  type ResolvedSlotState,
  type StoredImageSlotValue,
  type WebsiteImageSection,
} from '@/lib/website-image-catalog';

export const WEBSITE_IMAGE_SLOT_MAP = new Map(WEBSITE_IMAGE_SLOTS.map((slot) => [slot.key, slot]));

export const WEBSITE_IMAGES_SETTING_ID = 2;

type StoredRegistry = {
  draft: Record<string, StoredImageSlotValue>;
  published: Record<string, StoredImageSlotValue>;
  updatedAt: string | null;
  publishedAt: string | null;
};

export type ImageMetadataInfo = {
  filename: string;
  width: number | null;
  height: number | null;
};

export function sanitizeImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > 600) return null;
  if (trimmed.startsWith('//')) return null;
  if (trimmed.startsWith('/')) {
    if (trimmed.includes('..') || /[\u0000-\u001f]/.test(trimmed)) return null;
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractFilenameFromUrl(url: string): string {
  if (!url) return 'None';
  try {
    const clean = url.split('?')[0].split('#')[0];
    const last = clean.split('/').filter(Boolean).pop();
    return last || url;
  } catch {
    return url;
  }
}

const publicDimCache = new Map<string, ImageMetadataInfo>();

export async function inspectImageMetadata(
  url: string,
  mediaAssetMap?: Map<string, ImageMetadataInfo>,
): Promise<ImageMetadataInfo> {
  if (!url) {
    return { filename: 'No image', width: null, height: null };
  }

  if (url.startsWith('/api/media/')) {
    const id = url.slice('/api/media/'.length).split('?')[0];
    const cached = mediaAssetMap?.get(id);
    if (cached) return cached;
    try {
      const asset = await prisma.mediaAsset.findUnique({
        where: { id },
        select: { filename: true, width: true, height: true },
      });
      if (asset) {
        return {
          filename: asset.filename,
          width: asset.width ?? null,
          height: asset.height ?? null,
        };
      }
    } catch {
      // fall through
    }
    return { filename: extractFilenameFromUrl(url), width: null, height: null };
  }

  if (url.startsWith('/') && !url.startsWith('//')) {
    const cached = publicDimCache.get(url);
    if (cached) return cached;
    const publicRoot = path.resolve(process.cwd(), 'public');
    const relPath = url.replace(/^\/+/, '');
    const candidate = path.resolve(publicRoot, relPath);
    if (candidate.startsWith(publicRoot + path.sep)) {
      try {
        const buffer = await fs.readFile(candidate);
        const meta = await sharp(buffer).metadata();
        const info: ImageMetadataInfo = {
          filename: path.basename(candidate),
          width: typeof meta.width === 'number' ? meta.width : null,
          height: typeof meta.height === 'number' ? meta.height : null,
        };
        publicDimCache.set(url, info);
        return info;
      } catch {
        // file may not exist on disk
      }
    }
  }

  return { filename: extractFilenameFromUrl(url), width: null, height: null };
}

function buildDefaultSlotMap(): Record<string, StoredImageSlotValue> {
  const map: Record<string, StoredImageSlotValue> = {};
  for (const slot of WEBSITE_IMAGE_SLOTS) {
    map[slot.key] = {
      url: slot.defaultUrl,
      alt: slot.defaultAlt,
      filename: slot.defaultUrl ? extractFilenameFromUrl(slot.defaultUrl) : null,
      width: null,
      height: null,
    };
  }
  return map;
}

function mergeSlotMap(raw: unknown, fallback: Record<string, StoredImageSlotValue>): Record<string, StoredImageSlotValue> {
  const result: Record<string, StoredImageSlotValue> = {};
  const source = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  for (const slot of WEBSITE_IMAGE_SLOTS) {
    const base = fallback[slot.key];
    const item = source[slot.key];
    if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      const validUrl = sanitizeImageUrl(rec.url);
      const url = validUrl !== null ? validUrl : base.url;
      const alt = typeof rec.alt === 'string' ? rec.alt.slice(0, 240) : base.alt;
      result[slot.key] = {
        url,
        alt,
        filename: typeof rec.filename === 'string' ? rec.filename : url ? extractFilenameFromUrl(url) : null,
        width: typeof rec.width === 'number' ? rec.width : null,
        height: typeof rec.height === 'number' ? rec.height : null,
        updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : undefined,
      };
    } else {
      result[slot.key] = { ...base };
    }
  }
  return result;
}

export async function readWebsiteImageRegistry(): Promise<StoredRegistry> {
  const defaults = buildDefaultSlotMap();
  try {
    const row = (await prisma.siteSetting.findUnique({ where: { id: WEBSITE_IMAGES_SETTING_ID } })) as {
      data?: unknown;
    } | null;
    if (!row || typeof row.data !== 'object' || row.data === null) {
      return {
        draft: defaults,
        published: defaults,
        updatedAt: null,
        publishedAt: null,
      };
    }
    const raw = row.data as Record<string, unknown>;
    const published = mergeSlotMap(raw.published, defaults);
    const draft = mergeSlotMap(raw.draft, published);
    return {
      draft,
      published,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
      publishedAt: typeof raw.publishedAt === 'string' ? raw.publishedAt : null,
    };
  } catch {
    return {
      draft: defaults,
      published: defaults,
      updatedAt: null,
      publishedAt: null,
    };
  }
}

export async function writeWebsiteImageRegistry(next: StoredRegistry): Promise<void> {
  const jsonPayload = next as unknown as Prisma.InputJsonValue;
  await prisma.siteSetting.upsert({
    where: { id: WEBSITE_IMAGES_SETTING_ID },
    update: { data: jsonPayload },
    create: { id: WEBSITE_IMAGES_SETTING_ID, data: jsonPayload },
  });
}

export type PublishedWebsiteImages = Record<string, { url: string; alt: string }>;

export async function getPublishedWebsiteImages(): Promise<PublishedWebsiteImages> {
  const registry = await readWebsiteImageRegistry();
  const out: PublishedWebsiteImages = {};
  for (const slot of WEBSITE_IMAGE_SLOTS) {
    const entry = registry.published[slot.key];
    out[slot.key] = {
      url: entry?.url ?? slot.defaultUrl,
      alt: entry?.alt ?? slot.defaultAlt,
    };
  }
  return out;
}

export async function getWebsiteImageManagerData() {
  const [registry, categories, products, mediaAssets] = await Promise.all([
    readWebsiteImageRegistry(),
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.mediaAsset
      .findMany({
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
      })
      .catch((error) => {
        // Keep the rest of the manager usable if the media migration has not been
        // applied yet; uploads will still surface the schema error clearly.
        console.warn('[website-images] Media library unavailable:', error);
        return [] as Array<{
          id: string;
          filename: string;
          mimeType: string;
          size: number;
          width: number | null;
          height: number | null;
          createdAt: Date;
        }>;
      }),
  ]);

  const mediaMap = new Map<string, ImageMetadataInfo>(
    mediaAssets.map((asset) => [
      asset.id,
      { filename: asset.filename, width: asset.width ?? null, height: asset.height ?? null },
    ]),
  );

  const slots: ResolvedSlotState[] = await Promise.all(
    WEBSITE_IMAGE_SLOTS.map(async (slot) => {
      const rawDraft = registry.draft[slot.key] ?? { url: slot.defaultUrl, alt: slot.defaultAlt };
      const rawPublished = registry.published[slot.key] ?? { url: slot.defaultUrl, alt: slot.defaultAlt };
      const [draftMeta, pubMeta] = await Promise.all([
        inspectImageMetadata(rawDraft.url, mediaMap),
        inspectImageMetadata(rawPublished.url, mediaMap),
      ]);
      const hasDraftChanges = rawDraft.url !== rawPublished.url || rawDraft.alt !== rawPublished.alt;
      const isCustomized = rawPublished.url !== slot.defaultUrl || rawDraft.url !== slot.defaultUrl;
      return {
        ...slot,
        draft: {
          url: rawDraft.url,
          alt: rawDraft.alt,
          filename: draftMeta.filename,
          width: rawDraft.width ?? draftMeta.width,
          height: rawDraft.height ?? draftMeta.height,
          updatedAt: rawDraft.updatedAt,
        },
        published: {
          url: rawPublished.url,
          alt: rawPublished.alt,
          filename: pubMeta.filename,
          width: rawPublished.width ?? pubMeta.width,
          height: rawPublished.height ?? pubMeta.height,
          updatedAt: rawPublished.updatedAt,
        },
        hasDraftChanges,
        isCustomized,
      };
    }),
  );

  const categoryRows = await Promise.all(
    categories.map(async (cat) => {
      const meta = await inspectImageMetadata(cat.image || '', mediaMap);
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        image: cat.image || '',
        isActive: cat.isActive,
        productCount: cat._count?.products ?? 0,
        filename: meta.filename,
        width: meta.width,
        height: meta.height,
      };
    }),
  );

  const productRows = await Promise.all(
    products.map(async (prod) => {
      const images = await Promise.all(
        prod.images.map(async (img) => {
          const meta = await inspectImageMetadata(img.url, mediaMap);
          return {
            id: img.id,
            url: img.url,
            alt: img.alt || prod.name,
            sortOrder: img.sortOrder,
            filename: meta.filename,
            width: meta.width,
            height: meta.height,
          };
        }),
      );
      return {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        sku: prod.sku,
        isActive: prod.isActive,
        categoryName: prod.category?.name || 'Uncategorized',
        images,
      };
    }),
  );

  const mediaLibrary = mediaAssets.map((asset) => ({
    id: asset.id,
    url: `/api/media/${asset.id}`,
    filename: asset.filename,
    mimeType: asset.mimeType,
    size: asset.size,
    width: asset.width ?? null,
    height: asset.height ?? null,
    createdAt: asset.createdAt instanceof Date ? asset.createdAt.toISOString() : String(asset.createdAt),
  }));

  return {
    slots,
    categories: categoryRows,
    products: productRows,
    mediaLibrary,
    updatedAt: registry.updatedAt,
    publishedAt: registry.publishedAt,
  };
}
