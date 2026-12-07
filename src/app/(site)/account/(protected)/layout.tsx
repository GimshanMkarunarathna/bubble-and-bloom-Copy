import { requireCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AccountNav } from '@/components/account/AccountNav';

export const dynamic = 'force-dynamic';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const customer = await requireCustomer();
  const unread = await prisma.notification.count({ where: { userId: customer.id, isRead: false } });

  return (
    <div className="container-site py-10 sm:py-14">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-3">Your account</p>
          <h1 className="display text-[clamp(2.2rem,4.5vw,3.5rem)]">Hello, {customer.name.split(' ')[0]}.</h1>
        </div>
        <p className="text-[11px] text-muted">Signed in as {customer.email || customer.phone}</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[200px_1fr] lg:gap-12">
        <aside className="min-w-0">
          <AccountNav unread={unread} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
