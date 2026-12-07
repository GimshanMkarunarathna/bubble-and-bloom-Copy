import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ApiError, assertSameOrigin, errorResponse, json } from '@/lib/security';
import { updateSettings } from '@/lib/settings';
import {
  WEBSITE_IMAGE_SLOT_MAP,
  extractFilenameFromUrl,
  getWebsiteImageManagerData,
  inspectImageMetadata,
  readWebsiteImageRegistry,
  sanitizeImageUrl,
  writeWebsiteImageRegistry,
} from '@/lib/website-images';

export const runtime = 'nodejs';

const slotUpdateItemSchema = z.object({
  key: z.string().min(1).max(120),
  url: z.string().max(600),
  alt: z.string().max(240).optional(),
  filename: z.string().max(160).optional().nullable(),
  width: z.number().int().positive().max(20000).optional().nullable(),
  height: z.number().int().positive().max(20000).optional().nullable(),
});

const patchSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('save_slots'),
    slots: z.array(slotUpdateItemSchema).min(1).max(60),
  }),
  z.object({
    action: z.literal('publish_slots'),
    slots: z.array(slotUpdateItemSchema).min(1).max(60),
  }),
  z.object({
    action: z.literal('publish_all'),
  }),
  z.object({
    action: z.literal('reset_slot'),
    key: z.string().min(1).max(120),
    publish: z.boolean().optional(),
  }),
  z.object({
    action: z.literal('update_category'),
    categoryId: z.string().min(1),
    image: z.string().max(600),
  }),
  z.object({
    action: z.literal('update_product'),
    productId: z.string().min(1),
    images: z
      .array(
        z.object({
          url: z.string().min(1).max(600),
          alt: z.string().max(240).optional(),
        }),
      )
      .max(20),
  }),
]);

function revalidateStorefront(extraPaths: string[] = []) {
  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath('/about');
  revalidatePath('/contact');
  revalidatePath('/account/login');
  revalidatePath('/account/register');
  revalidatePath('/admin/login');
  for (const p of extraPaths) {
    revalidatePath(p);
  }
}

export async function GET() {
  try {
    await requireAdminApi();
    const data = await getWebsiteImageManagerData();
    return json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const rawBody = await request.json().catch(() => null);
    const parsed = patchSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new ApiError(422, 'Please check the submitted image update details.', parsed.error.flatten());
    }
    const input = parsed.data;
    const nowIso = new Date().toISOString();

    if (input.action === 'save_slots' || input.action === 'publish_slots') {
      const registry = await readWebsiteImageRegistry();
      let brandEmblemUpdated: string | null = null;

      for (const item of input.slots) {
        const def = WEBSITE_IMAGE_SLOT_MAP.get(item.key);
        if (!def) throw new ApiError(422, `Unknown website image slot: ${item.key}`);
        const cleanUrl = sanitizeImageUrl(item.url);
        if (cleanUrl === null) {
          throw new ApiError(422, `Invalid image URL for ${def.label}. Use a relative / path or http(s) URL.`);
        }
        const meta = await inspectImageMetadata(cleanUrl);
        const slotValue = {
          url: cleanUrl,
          alt: (item.alt ?? def.defaultAlt).trim().slice(0, 240),
          filename: item.filename || (cleanUrl ? meta.filename : 'No image'),
          width: item.width ?? meta.width,
          height: item.height ?? meta.height,
          updatedAt: nowIso,
        };
        registry.draft[item.key] = slotValue;
        if (input.action === 'publish_slots') {
          registry.published[item.key] = { ...slotValue };
          if (item.key === 'brand.emblemLogo') {
            brandEmblemUpdated = cleanUrl;
          }
        }
      }

      registry.updatedAt = nowIso;
      if (input.action === 'publish_slots') {
        registry.publishedAt = nowIso;
      }

      await writeWebsiteImageRegistry(registry);
      if (brandEmblemUpdated !== null) {
        await updateSettings({ logoUrl: brandEmblemUpdated });
      }
      if (input.action === 'publish_slots') {
        revalidateStorefront();
      }
      const data = await getWebsiteImageManagerData();
      return json({ ok: true, ...data });
    }

    if (input.action === 'publish_all') {
      const registry = await readWebsiteImageRegistry();
      for (const key of Object.keys(registry.draft)) {
        registry.published[key] = { ...registry.draft[key], updatedAt: nowIso };
      }
      registry.publishedAt = nowIso;
      await writeWebsiteImageRegistry(registry);
      if (registry.published['brand.emblemLogo']) {
        await updateSettings({ logoUrl: registry.published['brand.emblemLogo'].url });
      }
      revalidateStorefront();
      const data = await getWebsiteImageManagerData();
      return json({ ok: true, ...data });
    }

    if (input.action === 'reset_slot') {
      const def = WEBSITE_IMAGE_SLOT_MAP.get(input.key);
      if (!def) throw new ApiError(422, `Unknown website image slot: ${input.key}`);
      const registry = await readWebsiteImageRegistry();
      const meta = await inspectImageMetadata(def.defaultUrl);
      const resetValue = {
        url: def.defaultUrl,
        alt: def.defaultAlt,
        filename: def.defaultUrl ? meta.filename || extractFilenameFromUrl(def.defaultUrl) : 'No image',
        width: meta.width,
        height: meta.height,
        updatedAt: nowIso,
      };
      registry.draft[input.key] = resetValue;
      registry.updatedAt = nowIso;
      if (input.publish !== false) {
        registry.published[input.key] = { ...resetValue };
        registry.publishedAt = nowIso;
        if (input.key === 'brand.emblemLogo') {
          await updateSettings({ logoUrl: def.defaultUrl });
        }
        revalidateStorefront();
      }
      await writeWebsiteImageRegistry(registry);
      const data = await getWebsiteImageManagerData();
      return json({ ok: true, ...data });
    }

    if (input.action === 'update_category') {
      const existing = await prisma.category.findUnique({ where: { id: input.categoryId } });
      if (!existing) throw new ApiError(404, 'Category not found.');
      const cleanUrl = sanitizeImageUrl(input.image);
      if (cleanUrl === null) {
        throw new ApiError(422, 'Please provide a valid image URL or uploaded asset path.');
      }
      await prisma.category.update({
        where: { id: existing.id },
        data: { image: cleanUrl || null },
      });
      revalidateStorefront();
      const data = await getWebsiteImageManagerData();
      return json({ ok: true, ...data });
    }

    if (input.action === 'update_product') {
      const existing = await prisma.product.findUnique({ where: { id: input.productId } });
      if (!existing) throw new ApiError(404, 'Product not found.');

      const sanitizedImages: { url: string; alt: string }[] = [];
      for (const imgItem of input.images) {
        const cleanUrl = sanitizeImageUrl(imgItem.url);
        if (!cleanUrl) {
          throw new ApiError(422, 'Each product image must have a valid image path or http(s) URL.');
        }
        sanitizedImages.push({
          url: cleanUrl,
          alt: (imgItem.alt || existing.name).trim().slice(0, 240),
        });
      }

      await prisma.$transaction(async (tx) => {
        await tx.productImage.deleteMany({ where: { productId: existing.id } });
        if (sanitizedImages.length > 0) {
          await tx.productImage.createMany({
            data: sanitizedImages.map((imgItem, index) => ({
              productId: existing.id,
              url: imgItem.url,
              alt: imgItem.alt,
              sortOrder: index,
            })),
          });
        }
      });

      revalidateStorefront([`/product/${existing.slug}`]);
      const data = await getWebsiteImageManagerData();
      return json({ ok: true, ...data });
    }

    throw new ApiError(400, 'Unsupported action.');
  } catch (error) {
    return errorResponse(error);
  }
}
