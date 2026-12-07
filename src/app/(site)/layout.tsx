import { getSettings, isSeasonActive } from '@/lib/settings';
import { prisma } from '@/lib/prisma';
import { getCurrentCustomer } from '@/lib/auth';
import { formatLKR } from '@/lib/money';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { Snowfall } from '@/components/seasonal/SeasonalDecor';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, customer] = await Promise.all([
    getSettings(),
    prisma.category.findMany({
      where: { isActive: true, products: { some: { isActive: true } } },
      orderBy: { sortOrder: 'asc' },
      select: { name: true, slug: true },
    }),
    getCurrentCustomer(),
  ]);

  const seasonal = isSeasonActive(settings);
  const deliveryNote =
    settings.freeDeliveryThreshold > 0
      ? `Complimentary delivery on orders over ${formatLKR(settings.freeDeliveryThreshold)}`
      : 'Hand-delivered across Sri Lanka';

  const announcement =
    seasonal && settings.seasonalMessage
      ? `${settings.seasonalMessage} · ${deliveryNote}`
      : `${deliveryNote} · Made with care in Colombo`;

  return (
    <div className="flex min-h-screen flex-col">
      {seasonal && <Snowfall />}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-ink focus:px-4 focus:py-3 focus:text-xs focus:text-cream"
      >
        Skip to content
      </a>
      <SiteHeader
        brandName={settings.brandName}
        tagline={settings.tagline}
        logoUrl={settings.logoUrl}
        categories={categories}
        customerName={customer?.name ?? null}
        announcement={announcement}
        seasonal={seasonal}
        seasonalGreeting={settings.seasonalGreeting}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} seasonal={seasonal} />
      <CartDrawer deliveryFee={settings.deliveryFee} freeDeliveryThreshold={settings.freeDeliveryThreshold} />
    </div>
  );
}
