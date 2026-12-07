'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Loader2, LockKeyhole, MapPin, Tag, X } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatLKR } from '@/lib/money';
import { SRI_LANKA_DISTRICTS } from '@/lib/geo';
import { EmptyState } from '@/components/ui/EmptyState';
import type { CartItem } from '@/lib/types';

type Address = {
  id: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  district: string | null;
  postalCode: string | null;
  phone: string;
  isDefault: boolean;
};

type CheckoutCustomer = {
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
} | null;

export function CheckoutForm({
  settings,
  customer,
  addresses,
}: {
  settings: {
    deliveryFee: number;
    freeDeliveryThreshold: number;
    taxRate: number;
    paymentMethods: string[];
    bankDetails: string;
  };
  customer: CheckoutCustomer;
  addresses: Address[];
}) {
  const { items, subtotal, clearCart, hydrated } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promo, setPromo] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<string>(addresses.find((address) => address.isDefault)?.id || '');
  const [paymentMethod, setPaymentMethod] = useState(settings.paymentMethods[0] || 'Cash on Delivery');
  const [form, setForm] = useState({
    customerName: customer?.name || '',
    customerEmail: customer?.email || '',
    customerPhone: customer?.phone || '',
    customerWhatsapp: customer?.whatsapp || '',
    recipientName: '',
    recipientPhone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    district: 'Colombo',
    postalCode: '',
    deliveryDate: '',
    giftMessage: '',
    instructions: '',
  });

  const discount = promo?.discount || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryFee =
    settings.freeDeliveryThreshold > 0 && afterDiscount >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  const tax = Math.round((afterDiscount * settings.taxRate) / 100);
  const total = afterDiscount + deliveryFee + tax;

  const minDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().slice(0, 10);
  }, []);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function applyAddress(address: Address) {
    setSelectedAddress(address.id);
    setForm((current) => ({
      ...current,
      addressLine1: address.line1,
      addressLine2: address.line2 || '',
      city: address.city,
      district: address.district || 'Colombo',
      postalCode: address.postalCode || '',
      customerPhone: current.customerPhone || address.phone,
    }));
  }

  async function applyPromo() {
    const code = promoCode.trim();
    if (!code) return;
    setPromoLoading(true);
    try {
      const response = await fetch('/api/coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'This code could not be applied.');
      setPromo({ code: data.code, discount: data.discount, label: data.label });
      toast(`Promo ${data.code} applied.`);
    } catch (caught) {
      setPromo(null);
      toast(caught instanceof Error ? caught.message : 'This code could not be applied.', 'error');
    } finally {
      setPromoLoading(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        paymentMethod,
        promoCode: promo?.code || '',
        items: items.map((item: CartItem) => ({
          productId: item.productId,
          quantity: item.quantity,
          options: item.options,
          personalization: item.personalization || '',
        })),
      };
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'We could not place your order. Please try again.');
      }
      clearCart();
      router.push(`/order/${data.publicToken}?placed=1`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'We could not place your order.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return <div className="skeleton h-[520px] w-full" />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<MapPin className="h-8 w-8" />}
        title="There is nothing to check out"
        description="Add a gift to your bag first, then we will arrange the rest."
        action={{ label: 'Explore gifts', href: '/shop' }}
      />
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_390px] lg:gap-14">
      <div className="space-y-9">
        {error && (
          <div role="alert" className="border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">
            {error}
          </div>
        )}

        <section>
          <div className="flex items-center gap-3 border-b border-line pb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[10px] text-chocolate">1</span>
            <h2 className="text-[11px] font-medium uppercase tracking-label">Your details</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className="field-label">Full name *</label>
              <input
                id="customerName"
                required
                value={form.customerName}
                onChange={(event) => update('customerName', event.target.value)}
                className="input"
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="customerPhone" className="field-label">Phone *</label>
              <input
                id="customerPhone"
                required
                value={form.customerPhone}
                onChange={(event) => update('customerPhone', event.target.value)}
                className="input"
                placeholder="07X XXX XXXX"
                autoComplete="tel"
              />
            </div>
            <div>
              <label htmlFor="customerEmail" className="field-label">Email</label>
              <input
                id="customerEmail"
                type="email"
                value={form.customerEmail}
                onChange={(event) => update('customerEmail', event.target.value)}
                className="input"
                autoComplete="email"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="customerWhatsapp" className="field-label">WhatsApp number (for order updates)</label>
              <input
                id="customerWhatsapp"
                value={form.customerWhatsapp}
                onChange={(event) => update('customerWhatsapp', event.target.value)}
                className="input"
                placeholder="+94 77 123 4567"
              />
            </div>
          </div>
          {!customer && (
            <p className="mt-3 text-[11px] text-muted">
              Checking out as a guest. <Link href="/account/login?next=/checkout" className="text-rose-ink underline underline-offset-4">Sign in</Link> to use saved addresses and track your order.
            </p>
          )}
        </section>

        <section>
          <div className="flex items-center gap-3 border-b border-line pb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[10px] text-chocolate">2</span>
            <h2 className="text-[11px] font-medium uppercase tracking-label">Delivery</h2>
          </div>

          {addresses.length > 0 && (
            <div className="mt-5">
              <p className="field-label">Saved addresses</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {addresses.map((address) => (
                  <button
                    key={address.id}
                    type="button"
                    onClick={() => applyAddress(address)}
                    className={`border px-4 py-3 text-left transition ${
                      selectedAddress === address.id ? 'border-ink bg-cream' : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="flex items-center justify-between text-[10px] uppercase tracking-label">
                      {address.label}
                      {selectedAddress === address.id && <Check className="h-3.5 w-3.5 text-rose-ink" />}
                    </span>
                    <span className="mt-1 block text-[12px] leading-relaxed text-muted">
                      {address.line1}, {address.city}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recipientName" className="field-label">Recipient name *</label>
              <input
                id="recipientName"
                required
                value={form.recipientName}
                onChange={(event) => update('recipientName', event.target.value)}
                className="input"
                placeholder="Who is this gift for?"
              />
            </div>
            <div>
              <label htmlFor="recipientPhone" className="field-label">Recipient phone</label>
              <input
                id="recipientPhone"
                value={form.recipientPhone}
                onChange={(event) => update('recipientPhone', event.target.value)}
                className="input"
                placeholder="For delivery coordination"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="addressLine1" className="field-label">Address line 1 *</label>
              <input
                id="addressLine1"
                required
                value={form.addressLine1}
                onChange={(event) => update('addressLine1', event.target.value)}
                className="input"
                autoComplete="address-line1"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="addressLine2" className="field-label">Address line 2</label>
              <input
                id="addressLine2"
                value={form.addressLine2}
                onChange={(event) => update('addressLine2', event.target.value)}
                className="input"
                autoComplete="address-line2"
              />
            </div>
            <div>
              <label htmlFor="city" className="field-label">City *</label>
              <input
                id="city"
                required
                value={form.city}
                onChange={(event) => update('city', event.target.value)}
                className="input"
                autoComplete="address-level2"
              />
            </div>
            <div>
              <label htmlFor="district" className="field-label">District</label>
              <select
                id="district"
                value={form.district}
                onChange={(event) => update('district', event.target.value)}
                className="select"
              >
                {SRI_LANKA_DISTRICTS.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="postalCode" className="field-label">Postal code</label>
              <input
                id="postalCode"
                value={form.postalCode}
                onChange={(event) => update('postalCode', event.target.value)}
                className="input"
                autoComplete="postal-code"
              />
            </div>
            <div>
              <label htmlFor="deliveryDate" className="field-label">Preferred delivery date</label>
              <input
                id="deliveryDate"
                type="date"
                min={minDate}
                value={form.deliveryDate}
                onChange={(event) => update('deliveryDate', event.target.value)}
                className="input"
              />
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 border-b border-line pb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[10px] text-chocolate">3</span>
            <h2 className="text-[11px] font-medium uppercase tracking-label">The personal touch</h2>
          </div>
          <div className="mt-5 grid gap-4">
            <div>
              <label htmlFor="giftMessage" className="field-label">Gift message (we will hand-write this)</label>
              <textarea
                id="giftMessage"
                value={form.giftMessage}
                onChange={(event) => update('giftMessage', event.target.value)}
                maxLength={500}
                className="textarea"
                placeholder="A little note for the recipient…"
              />
            </div>
            <div>
              <label htmlFor="instructions" className="field-label">Delivery instructions</label>
              <textarea
                id="instructions"
                value={form.instructions}
                onChange={(event) => update('instructions', event.target.value)}
                maxLength={500}
                className="textarea min-h-[80px]"
                placeholder="Gate code, preferred time, landmark…"
              />
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 border-b border-line pb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[10px] text-chocolate">4</span>
            <h2 className="text-[11px] font-medium uppercase tracking-label">Payment</h2>
          </div>
          <div className="mt-5 space-y-2">
            {settings.paymentMethods.map((method) => (
              <label
                key={method}
                className={`flex cursor-pointer items-center justify-between border px-4 py-3.5 transition ${
                  paymentMethod === method ? 'border-ink bg-cream' : 'border-line hover:border-line-strong'
                }`}
              >
                <span className="flex items-center gap-3 text-sm">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="accent-rose-ink"
                  />
                  {method}
                </span>
                {paymentMethod === method && <Check className="h-4 w-4 text-rose-ink" />}
              </label>
            ))}
          </div>
          {paymentMethod === 'Bank Transfer' && settings.bankDetails && (
            <div className="mt-3 whitespace-pre-line border border-line bg-paper px-4 py-3 text-[12px] leading-relaxed text-muted">
              <p className="mb-1 text-[9px] uppercase tracking-label text-ink">Bank details</p>
              {settings.bankDetails}
            </div>
          )}
          <p className="mt-3 flex items-center gap-2 text-[11px] text-muted">
            <LockKeyhole className="h-3.5 w-3.5" /> We confirm every order before payment is collected.
          </p>
        </section>
      </div>

      <aside className="h-fit border border-line bg-paper lg:sticky lg:top-32">
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
        <div className="border-b border-line px-6 py-5">
          <h2 className="font-serif text-2xl">Your order</h2>
        </div>
        <div className="max-h-[280px] overflow-y-auto px-6 py-4">
          {items.map((item) => (
            <div key={item.key} className="flex justify-between gap-4 border-b border-line/60 py-3 text-sm last:border-0">
              <div>
                <p className="font-medium leading-snug">{item.name}</p>
                <p className="mt-0.5 text-[10px] text-muted">
                  Qty {item.quantity}
                  {item.options.length > 0 && ` · ${item.options.map((option) => option.value).join(', ')}`}
                </p>
              </div>
              <p className="shrink-0 text-[12px]">{formatLKR(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-line px-6 py-4">
          {promo ? (
            <div className="flex items-center justify-between bg-emerald-50 px-3 py-2.5 text-[11px] text-emerald-800">
              <span className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" /> {promo.code} · {promo.label}</span>
              <button type="button" onClick={() => { setPromo(null); setPromoCode(''); }} aria-label="Remove promo code">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={promoCode}
                onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
                placeholder="Promo code"
                className="input h-10 py-2 text-xs"
                aria-label="Promo code"
              />
              <button type="button" onClick={applyPromo} disabled={promoLoading || !promoCode.trim()} className="btn btn-ghost btn-sm h-10 shrink-0">
                {promoLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2.5 border-t border-line px-6 py-4 text-sm">
          <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatLKR(subtotal)}</span></div>
          {discount > 0 && <div className="flex justify-between text-emerald-800"><span>Discount</span><span>−{formatLKR(discount)}</span></div>}
          <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{deliveryFee === 0 ? 'Complimentary' : formatLKR(deliveryFee)}</span></div>
          {tax > 0 && <div className="flex justify-between"><span className="text-muted">Tax ({settings.taxRate}%)</span><span>{formatLKR(tax)}</span></div>}
        </div>
        <div className="flex items-center justify-between border-t border-line px-6 py-4">
          <span className="text-[10px] font-medium uppercase tracking-label">Total</span>
          <span className="font-serif text-2xl">{formatLKR(total)}</span>
        </div>
        <div className="px-6 pb-6">
          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Place order <ArrowRight className="h-3.5 w-3.5" /></>}
          </button>
          <p className="mt-3 text-center text-[10px] leading-relaxed text-muted">
            By placing your order you agree to our studio terms. We will confirm availability and delivery by WhatsApp.
          </p>
        </div>
      </aside>
    </form>
  );
}
