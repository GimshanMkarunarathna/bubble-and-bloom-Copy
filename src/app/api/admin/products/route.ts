import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { productSchema } from '@/lib/validation';
import { slugify } from '@/lib/utils';
import type { Prisma } from '@prisma/client';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || `gift-${Date.now()}`;
  let candidate = root;
  let counter = 1;
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${root}-${++counter}`;
  }
}

function productData(input: ReturnType<typeof productSchema.parse>) {
  return {
    name: input.name,
    sku: input.sku || null,
    shortDescription: input.shortDescription || null,
    description: input.description,
    categoryId: input.categoryId,
    price: input.price,
    costPrice: input.costPrice ?? null,
    stock: input.stock,
    lowStockAt: input.lowStockAt ?? null,
    isActive: input.isActive,
    isFeatured: input.isFeatured,
    isNewArrival: input.isNewArrival,
  };
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, productSchema);
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new ApiError(422, 'Please choose a valid category.');
    if (input.sku) {
      const existing = await prisma.product.findUnique({ where: { sku: input.sku } });
      if (existing) throw new ApiError(409, 'That SKU is already in use.');
    }
    const slug = await uniqueSlug(input.slug || input.name);
    const product = await prisma.product.create({
      data: {
        ...productData(input),
        slug,
        images: {
          create: input.images.map((image, index) => ({
            url: image.url,
            alt: image.alt || input.name,
            sortOrder: index,
          })),
        },
        options: {
          create: input.options.map((option, index) => ({
            name: option.name,
            type: option.type,
            values: option.values || null,
            required: option.required,
            sortOrder: index,
          })),
        },
      },
      include: { images: true, options: true },
    });
    revalidatePath('/', 'layout');
    return json({ product }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const body = (await request.json().catch(() => null)) as { id?: string } & Record<string, unknown> | null;
    if (!body?.id || typeof body.id !== 'string') throw new ApiError(422, 'Product id is required.');
    const existing = await prisma.product.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, 'Product not found.');
    const input = productSchema.parse(body);
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new ApiError(422, 'Please choose a valid category.');
    if (input.sku && input.sku !== existing.sku) {
      const skuExists = await prisma.product.findUnique({ where: { sku: input.sku } });
      if (skuExists) throw new ApiError(409, 'That SKU is already in use.');
    }
    const slug = await uniqueSlug(input.slug || input.name, existing.id);
    const product = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: existing.id } });
      await tx.productOption.deleteMany({ where: { productId: existing.id } });
      return tx.product.update({
        where: { id: existing.id },
        data: {
          ...productData(input),
          slug,
          images: {
            create: input.images.map((image, index) => ({
              url: image.url,
              alt: image.alt || input.name,
              sortOrder: index,
            })),
          },
          options: {
            create: input.options.map((option, index) => ({
              name: option.name,
              type: option.type,
              values: option.values || null,
              required: option.required,
              sortOrder: index,
            })),
          },
        },
        include: { images: true, options: true },
      });
    });
    revalidatePath('/', 'layout');
    revalidatePath(`/product/${product.slug}`);
    return json({ product });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) throw new ApiError(422, 'Product id is required.');
    const product = await prisma.product.findUnique({ where: { id }, include: { _count: { select: { orderItems: true, invoiceItems: true } } } });
    if (!product) throw new ApiError(404, 'Product not found.');
    if (product._count.orderItems > 0 || product._count.invoiceItems > 0) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      revalidatePath('/', 'layout');
      revalidatePath(`/product/${product.slug}`);
      return json({ ok: true, archived: true, message: 'This product has order history, so it was archived instead of deleted.' });
    }
    await prisma.product.delete({ where: { id } });
    revalidatePath('/', 'layout');
    revalidatePath(`/product/${product.slug}`);
    return json({ ok: true, archived: false });
  } catch (error) {
    return errorResponse(error);
  }
}

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: { images: true; options: true; category: true } }>;
