import { getSettings } from '@/lib/settings';
import { CartView } from '@/components/shop/CartView';

export const dynamic = 'force-dynamic';

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="container-site py-12 sm:py-16">
      <div className="mb-9 max-w-2xl">
        <p className="eyebrow mb-4">Your selection</p>
        <h1 className="display text-[clamp(2.6rem,5.4vw,4.4rem)]">Shopping bag</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Review your gifts, then continue to checkout. Every order is wrapped by hand in our studio.
        </p>
      </div>
      <CartView deliveryFee={settings.deliveryFee} freeDeliveryThreshold={settings.freeDeliveryThreshold} />
    </div>
  );
}
