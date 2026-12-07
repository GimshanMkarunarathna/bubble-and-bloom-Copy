import Link from 'next/link';
import { LockKeyhole, MessageCircle, PackageCheck, ShieldCheck } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { getCurrentCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CheckoutForm } from '@/components/shop/CheckoutForm';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const [settings, customer] = await Promise.all([getSettings(), getCurrentCustomer()]);
  const addresses = customer
    ? await prisma.address.findMany({ where: { userId: customer.id }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }] })
    : [];

  return (
    <div className="container-site py-12 sm:py-16">
      <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-4">Almost yours</p>
          <h1 className="display text-[clamp(2.6rem,5.4vw,4.4rem)]">Checkout</h1>
        </div>
        <div className="flex flex-wrap gap-4 text-[10px] uppercase tracking-label text-muted">
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-gold" /> Secure</span>
          <span className="flex items-center gap-1.5"><PackageCheck className="h-3.5 w-3.5 text-gold" /> Hand-wrapped</span>
          <span className="flex items-center gap-1.5"><MessageCircle className="h-3.5 w-3.5 text-gold" /> WhatsApp updates</span>
        </div>
      </div>

      <CheckoutForm
        settings={{
          deliveryFee: settings.deliveryFee,
          freeDeliveryThreshold: settings.freeDeliveryThreshold,
          taxRate: settings.taxRate,
          paymentMethods: settings.paymentMethods,
          bankDetails: settings.bankDetails,
        }}
        customer={
          customer
            ? { name: customer.name, email: customer.email, phone: customer.phone, whatsapp: customer.whatsapp }
            : null
        }
        addresses={addresses}
      />

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[11px] text-muted">
        <p className="flex items-center gap-2"><LockKeyhole className="h-3.5 w-3.5" /> Your details are used only to fulfil this order.</p>
        <Link href="/cart" className="link-underline">Return to bag</Link>
      </div>
    </div>
  );
}
