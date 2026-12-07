import { requireCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NotificationList } from '@/components/account/NotificationList';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const customer = await requireCustomer();
  const notifications = await prisma.notification.findMany({
    where: { userId: customer.id },
    include: { order: { select: { publicToken: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <div className="border-b border-line pb-4">
        <h2 className="font-serif text-3xl">Notifications</h2>
        <p className="mt-1 text-[12px] text-muted">Updates on your orders and notes from the studio.</p>
      </div>
      <NotificationList
        initial={notifications.map((notification) => ({
          id: notification.id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          isRead: notification.isRead,
          createdAt: notification.createdAt.toISOString(),
          orderToken: notification.order?.publicToken || null,
        }))}
      />
    </div>
  );
}
