import Link from 'next/link';
import { Search, UserRound, Users } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { formatDate, initials } from '@/lib/utils';
import { AddCustomerButton } from '@/components/admin/CustomerForms';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  await requireAdmin();
  const { q, type } = await searchParams;
  const where: Prisma.UserWhereInput = {
    role: 'CUSTOMER',
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q } },
          ],
        }
      : {}),
    ...(type === 'registered' ? { passwordHash: { not: null } } : type === 'guest' ? { passwordHash: null } : {}),
  };

  const [customers, total, registered] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        orders: { where: { status: { not: 'CANCELLED' } }, select: { total: true } },
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.user.count({ where: { role: 'CUSTOMER', passwordHash: { not: null } } }),
  ]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Relationships</p>
          <h1 className="admin-heading mt-2">Customers</h1>
          <p className="mt-1 text-[12px] text-muted">{total} customer profiles · {registered} with accounts</p>
        </div>
        <AddCustomerButton />
      </div>

      <form className="mt-5 flex flex-col gap-2 border border-line bg-paper p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search name, email or phone…" className="input h-9 py-1.5 pl-9 text-xs" />
        </div>
        <select name="type" defaultValue={type || ''} className="select h-9 py-1.5 text-xs sm:w-48">
          <option value="">All customers</option>
          <option value="registered">Registered accounts</option>
          <option value="guest">Guest profiles</option>
        </select>
        <button type="submit" className="btn btn-ghost btn-sm h-9">Search</button>
        {(q || type) && <Link href="/admin/customers" className="self-center text-[9px] uppercase tracking-label text-rose-ink">Clear</Link>}
      </form>

      <div className="mt-4 overflow-hidden border border-line bg-paper">
        {customers.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Users className="h-7 w-7 text-gold" />
            <p className="mt-4 font-serif text-2xl">No customers found</p>
            <p className="mt-1 text-sm text-muted">Try another search, or add a customer manually.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-luxe min-w-[760px]">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th className="text-center">Orders</th>
                  <th className="text-right">Lifetime value</th>
                  <th>Joined</th>
                  <th className="text-right">Open</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => {
                  const spend = customer.orders.reduce((sum, order) => sum + order.total, 0);
                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-[9px] uppercase text-rose-ink">
                            {initials(customer.name)}
                          </span>
                          <div>
                            <Link href={`/admin/customers/${customer.id}`} className="text-[11px] font-medium hover:text-rose-ink">{customer.name}</Link>
                            {customer.notes && <p className="max-w-[180px] truncate text-[9px] text-muted">{customer.notes}</p>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-[10px]">{customer.phone || '—'}</p>
                        <p className="text-[9px] text-muted">{customer.email || 'No email'}</p>
                      </td>
                      <td>
                        <span className={customer.passwordHash ? 'badge !px-2 !py-0.5 !text-[8px]' : 'badge !px-2 !py-0.5 !text-[8px] text-muted'}>
                          {customer.passwordHash ? 'Account' : 'Guest'}
                        </span>
                      </td>
                      <td className="text-center text-[11px]">{customer._count.orders}</td>
                      <td className="text-right text-[11px] font-medium">{formatLKR(spend)}</td>
                      <td className="text-[10px] text-muted">{formatDate(customer.createdAt)}</td>
                      <td className="text-right">
                        <Link href={`/admin/customers/${customer.id}`} className="text-[9px] uppercase tracking-label text-rose-ink">View</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
