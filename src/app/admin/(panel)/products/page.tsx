import Image from 'next/image';
import Link from 'next/link';
import { Plus, Search, Package } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { cn } from '@/lib/utils';
import { DeleteProductButton } from '@/components/admin/DeleteProductButton';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; category?: string }>;
}) {
  await requireAdmin();
  const { q, status, category } = await searchParams;
  const where: Prisma.ProductWhereInput = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { sku: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(status === 'active' ? { isActive: true } : status === 'archived' ? { isActive: false } : {}),
    ...(category ? { category: { slug: category } } : {}),
  };

  const [products, categories, counts] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: { take: 1, orderBy: { sortOrder: 'asc' } }, category: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.product.groupBy({ by: ['isActive'], _count: true }),
  ]);

  const active = counts.find((entry) => entry.isActive)?._count || 0;
  const archived = counts.find((entry) => !entry.isActive)?._count || 0;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Catalogue</p>
          <h1 className="admin-heading mt-2">Products</h1>
          <p className="mt-1 text-[12px] text-muted">{active} active · {archived} archived</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add product
        </Link>
      </div>

      <form className="mt-6 flex flex-col gap-2 border border-line bg-paper p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search by name or SKU…" className="input h-9 py-1.5 pl-9 text-xs" />
        </div>
        <select name="category" defaultValue={category || ''} className="select h-9 py-1.5 text-xs sm:w-52">
          <option value="">All collections</option>
          {categories.map((entry) => (
            <option key={entry.id} value={entry.slug}>{entry.name}</option>
          ))}
        </select>
        <select name="status" defaultValue={status || ''} className="select h-9 py-1.5 text-xs sm:w-40">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
        <button type="submit" className="btn btn-ghost btn-sm h-9">Filter</button>
        {(q || status || category) && (
          <Link href="/admin/products" className="text-[9px] uppercase tracking-label text-rose-ink">Clear</Link>
        )}
      </form>

      <div className="mt-4 overflow-hidden border border-line bg-paper">
        {products.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Package className="h-7 w-7 text-gold" />
            <p className="mt-4 font-serif text-2xl">No products found</p>
            <p className="mt-1 text-sm text-muted">Try a different filter, or add a new gift to the collection.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-luxe min-w-[880px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Collection</th>
                  <th>SKU</th>
                  <th className="text-right">Price</th>
                  <th className="text-center">Stock</th>
                  <th>Status</th>
                  <th>Flags</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className={cn(!product.isActive && 'opacity-60')}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-blush">
                          {product.images[0] && (
                            <Image src={product.images[0].url} alt={product.name} fill sizes="40px" className="object-cover" />
                          )}
                        </div>
                        <div>
                          <Link href={`/admin/products/${product.id}`} className="text-[11px] font-medium hover:text-rose-ink">
                            {product.name}
                          </Link>
                          <p className="text-[9px] text-muted">{product.isActive ? 'Visible in shop' : 'Archived'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-[11px] text-muted">{product.category.name}</td>
                    <td className="text-[10px] text-muted">{product.sku || '—'}</td>
                    <td className="text-right text-[11px]">{formatLKR(product.price)}</td>
                    <td className="text-center">
                      <span className={cn(
                        'inline-block rounded-full px-2 py-0.5 text-[9px]',
                        product.stock === 0 ? 'bg-rose-50 text-rose-700' : product.stock <= 5 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800',
                      )}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <span className={cn('text-[9px] uppercase tracking-label', product.isActive ? 'text-emerald-700' : 'text-muted')}>
                        {product.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {product.isFeatured && <span className="badge !px-1.5 !py-0.5 !text-[7px]">Featured</span>}
                        {product.isNewArrival && <span className="badge !px-1.5 !py-0.5 !text-[7px]">New</span>}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-3">
                        <Link href={`/admin/products/${product.id}`} className="text-[9px] uppercase tracking-label text-rose-ink">Edit</Link>
                        <DeleteProductButton id={product.id} name={product.name} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
