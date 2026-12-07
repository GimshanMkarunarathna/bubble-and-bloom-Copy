import { prisma } from '@/lib/prisma';
import { ProductEditor } from '@/components/admin/ProductEditor';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } });
  return <ProductEditor categories={categories} />;
}
