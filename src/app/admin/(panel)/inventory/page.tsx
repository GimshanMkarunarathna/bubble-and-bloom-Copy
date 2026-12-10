import Link from 'next/link';
import { AlertTriangle, Boxes, PackageX, Warehouse } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { StockAdjustButton } from '@/components/admin/StockAdjustButton';

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  await requireAdmin();
  const settings = await getSettings();
  const [products, movements, allProducts] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }],
      include: { category: true },
    }),
    prisma.stockMovement.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.product.findMany({ where: { isActive: true }, select: { stock: true } }),
  ]);

  const low = products.filter((product) => product.stock <= settings.lowStockThreshold && product.stock > 0);
  const out = products.filter((product) => product.stock <= 0);
  const units = allProducts.reduce((sum, product) => sum + product.stock, 0);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Stock control</p>
          <h1 className="admin-heading mt-2">Inventory</h1>
          <p className="mt-1 text-[12px] text-muted">Monitor stock, adjust quantities and review movements.</p>
        </div>
        <Link href="/admin/settings" className="btn btn-ghost btn-sm">Stock settings</Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Units in studio', value: units, icon: Warehouse },
          { label: 'Active products', value: products.length, icon: Boxes },
          { label: 'Low stock', value: low.length, icon: AlertTriangle },
          { label: 'Out of stock', value: out.length, icon: PackageX },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-paper p-4">
            <stat.icon className="h-4 w-4 text-gold" strokeWidth={1.4} />
            <p className="mt-3 font-serif text-3xl">{stat.value}</p>
            <p className="mt-1 text-[9px] uppercase tracking-label text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_340px]">
        <section className="overflow-hidden border border-line bg-paper">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Stock by product</h2>
            <p className="mt-1 text-[10px] text-muted">Low-stock threshold: {settings.lowStockThreshold} units</p>
          </div>
          <div className="overflow-x-auto">
            <table className="table-luxe min-w-[620px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Collection</th>
                  <th className="text-center">Stock</th>
                  <th>Level</th>
                  <th className="text-right">Adjust</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <Link href={`/admin/products/${product.id}`} className="text-[11px] font-medium hover:text-rose-ink">{product.name}</Link>
                      <p className="text-[9px] text-muted">{product.sku || 'No SKU'}</p>
                    </td>
                    <td className="text-[10px] text-muted">{product.category.name}</td>
                    <td className="text-center text-[12px] font-medium">{product.stock}</td>
                    <td>
                      <span className={cn(
                        'inline-block rounded-full px-2 py-0.5 text-[9px]',
                        product.stock <= 0 ? 'bg-rose-50 text-rose-700' : product.stock <= settings.lowStockThreshold ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800',
                      )}>
                        {product.stock <= 0 ? 'Out of stock' : product.stock <= settings.lowStockThreshold ? 'Low stock' : 'Healthy'}
                      </span>
                    </td>
                    <td className="text-right">
                      <StockAdjustButton id={product.id} name={product.name} stock={product.stock} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-line bg-paper">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-[10px] font-medium uppercase tracking-label">Recent movements</h2>
          </div>
          {movements.length === 0 ? (
            <p className="px-5 py-8 text-[12px] text-muted">No stock movements recorded yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {movements.map((movement) => (
                <li key={movement.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium">{movement.product.name}</p>
                      <p className="mt-0.5 text-[9px] text-muted">{movement.reason}{movement.note ? ` · ${movement.note}` : ''}</p>
                      <p className="mt-0.5 text-[8px] text-muted/60">{formatDateTime(movement.createdAt)}</p>
                    </div>
                    <span className={cn('shrink-0 text-[11px] font-medium', movement.delta > 0 ? 'text-emerald-700' : 'text-rose-ink')}>
                      {movement.delta > 0 ? `+${movement.delta}` : movement.delta}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
