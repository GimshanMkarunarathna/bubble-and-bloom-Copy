import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { PromotionManager } from '@/components/admin/PromotionManager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireAdmin();
  const [settings, promotions] = await Promise.all([
    getSettings(),
    prisma.promotion.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  return (
    <div>
      <SettingsForm initial={settings} />
      <PromotionManager
        initial={promotions.map((promotion) => ({
          id: promotion.id,
          code: promotion.code,
          type: promotion.type,
          value: promotion.value,
          minSubtotal: promotion.minSubtotal,
          isActive: promotion.isActive,
          expiresAt: promotion.expiresAt?.toISOString() || null,
        }))}
      />
    </div>
  );
}
