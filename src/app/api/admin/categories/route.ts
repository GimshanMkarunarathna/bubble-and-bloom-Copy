import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { categorySchema } from '@/lib/validation';
import { slugify } from '@/lib/utils';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || `collection-${Date.now()}`;
  let candidate = root;
  let counter = 1;
  while (true) {
    const existing = await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${root}-${++counter}`;
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, categorySchema);
    const slug = await uniqueSlug(input.slug || input.name);
    const category = await prisma.category.create({
      data: {
        name: input.name,
        slug,
        description: input.description || null,
        image: input.image || null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    revalidatePath('/', 'layout');
    return json({ category }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const body = (await request.json().catch(() => null)) as { id?: string } & Record<string, unknown> | null;
    if (!body?.id || typeof body.id !== 'string') throw new ApiError(422, 'Category id is required.');
    const existing = await prisma.category.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, 'Category not found.');
    const input = categorySchema.parse(body);
    const slug = await uniqueSlug(input.slug || input.name, existing.id);
    const category = await prisma.category.update({
      where: { id: existing.id },
      data: {
        name: input.name,
        slug,
        description: input.description || null,
        image: input.image || null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    revalidatePath('/', 'layout');
    return json({ category });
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
    if (!id) throw new ApiError(422, 'Category id is required.');
    const category = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
    if (!category) throw new ApiError(404, 'Category not found.');
    if (category._count.products > 0) {
      throw new ApiError(409, 'This collection still contains products. Move or archive them before deleting it.');
    }
    await prisma.category.delete({ where: { id } });
    revalidatePath('/', 'layout');
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
