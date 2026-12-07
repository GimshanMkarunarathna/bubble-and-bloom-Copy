import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Studio admin' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const settings = await getSettings();
  const [pending, lowStock, contacts] = await Promise.all([
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.product.count({
      where: {
        isActive: true,
        stock: { lte: settings.lowStockThreshold },
      },
    }),
    prisma.notification.count({ where: { userId: admin.id, type: 'CONTACT_MESSAGE', isRead: false } }),
  ]);

  return (
    <AdminShell
      adminName={admin.name}
      brandName={settings.brandName}
      logoUrl={settings.logoUrl}
      pending={pending}
      lowStock={lowStock}
      contacts={contacts}
    >
      {children}
    </AdminShell>
  );
}
