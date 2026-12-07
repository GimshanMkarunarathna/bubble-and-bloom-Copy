'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';
import type { SiteSettings } from '@/lib/settings';
import { formatRupeesInput, toCents } from '@/lib/money';

type FormState = Omit<SiteSettings, 'deliveryFee' | 'freeDeliveryThreshold'> & {
  deliveryFee: string;
  freeDeliveryThreshold: string;
};

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [methodDraft, setMethodDraft] = useState('');
  const [form, setForm] = useState<FormState>({
    ...initial,
    deliveryFee: formatRupeesInput(initial.deliveryFee),
    freeDeliveryThreshold: formatRupeesInput(initial.freeDeliveryThreshold),
  });

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function uploadLogo(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed.');
      set('logoUrl', data.url);
      toast('Logo uploaded. Save settings to publish it.');
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  }

  function addMethod() {
    const value = methodDraft.trim();
    if (!value) return;
    if (form.paymentMethods.includes(value)) {
      setMethodDraft('');
      return;
    }
    set('paymentMethods', [...form.paymentMethods, value]);
    setMethodDraft('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (form.paymentMethods.length === 0) {
      setError('Add at least one payment method.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        deliveryFee: toCents(form.deliveryFee || '0'),
        freeDeliveryThreshold: toCents(form.freeDeliveryThreshold || '0'),
      };
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save settings.');
      toast('Studio settings saved.');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save settings.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Configuration</p>
          <h1 className="admin-heading mt-2">Studio settings</h1>
          <p className="mt-1 text-[12px] text-muted">Brand identity, delivery, payments and invoice details.</p>
        </div>
        <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Save className="h-3.5 w-3.5" /> Save settings</>}
        </button>
      </div>

      {error && <div role="alert" className="mt-5 border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">{error}</div>}

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Brand identity</h2>
            <p className="mt-1 text-[11px] text-muted">Shown in the storefront, emails and invoices.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="brandName" className="field-label">Brand name *</label>
                <input id="brandName" required value={form.brandName} onChange={(event) => set('brandName', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="tagline" className="field-label">Tagline</label>
                <input id="tagline" value={form.tagline} onChange={(event) => set('tagline', event.target.value)} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="field-label">Business address</label>
                <input id="address" value={form.address} onChange={(event) => set('address', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="contactPhone" className="field-label">Contact phone</label>
                <input id="contactPhone" value={form.contactPhone} onChange={(event) => set('contactPhone', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="whatsappNumber" className="field-label">WhatsApp number</label>
                <input id="whatsappNumber" value={form.whatsappNumber} onChange={(event) => set('whatsappNumber', event.target.value)} className="input" placeholder="94771234567" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="email" className="field-label">Email</label>
                <input id="email" type="email" value={form.email} onChange={(event) => set('email', event.target.value)} className="input" />
              </div>
            </div>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Emblem</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Your emblem is framed inside the circular champagne-gold seal beside the Bubble &amp; Bloom wordmark. A
              square PNG with a transparent background works best.
            </p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-24 w-full max-w-[220px] items-center justify-center border border-dashed border-line-strong bg-cream/50 p-3">
                {form.logoUrl ? (
                  <span className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-full border border-gold/70 bg-ivory p-1 shadow-soft">
                    <Image src={form.logoUrl} alt={form.brandName} fill sizes="64px" className="rounded-full object-contain" />
                  </span>
                ) : (
                  <span className="text-center text-[9px] uppercase tracking-label text-muted">Text wordmark in use</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="btn btn-ghost btn-sm cursor-pointer">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                  {uploading ? 'Uploading…' : 'Upload emblem'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) uploadLogo(file);
                      event.target.value = '';
                    }}
                  />
                </label>
                {form.logoUrl && (
                  <button type="button" onClick={() => set('logoUrl', '')} className="btn btn-ghost btn-sm text-rose-ink">
                    Remove emblem
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor="logoUrl" className="field-label">Or paste an image URL</label>
              <input id="logoUrl" value={form.logoUrl} onChange={(event) => set('logoUrl', event.target.value)} className="input" placeholder="/uploads/logo.png" />
            </div>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Social profiles</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="instagram" className="field-label">Instagram</label>
                <input id="instagram" value={form.instagram} onChange={(event) => set('instagram', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="tiktok" className="field-label">TikTok</label>
                <input id="tiktok" value={form.tiktok} onChange={(event) => set('tiktok', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="facebook" className="field-label">Facebook</label>
                <input id="facebook" value={form.facebook} onChange={(event) => set('facebook', event.target.value)} className="input" />
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden border border-gold/30 bg-paper p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/10 blur-2xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Seasonal storefront</h2>
                <p className="mt-1 text-[11px] text-muted">
                  Adds subtle seasonal styling to the storefront only. Admin always keeps the standard brand theme.
                </p>
              </div>
              <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[10px] uppercase tracking-label text-ink-soft">
                <input
                  type="checkbox"
                  checked={form.seasonalEnabled}
                  onChange={(event) => set('seasonalEnabled', event.target.checked)}
                  className="h-4 w-4 accent-[#4a2417]"
                />
                {form.seasonalEnabled ? 'On' : 'Off'}
              </label>
            </div>
            <div className="relative mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="seasonalTheme" className="field-label">Active theme</label>
                <select
                  id="seasonalTheme"
                  value={form.seasonalTheme}
                  onChange={(event) => set('seasonalTheme', event.target.value as SiteSettings['seasonalTheme'])}
                  className="select"
                >
                  <option value="christmas">Christmas — blush, gold &amp; ivory</option>
                  <option value="none">None — standard brand theme</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="seasonalStart" className="field-label">Starts (MM-DD)</label>
                  <input
                    id="seasonalStart"
                    value={form.seasonalStart}
                    onChange={(event) => set('seasonalStart', event.target.value)}
                    placeholder="11-15"
                    pattern="\d{2}-\d{2}"
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="seasonalEnd" className="field-label">Ends (MM-DD)</label>
                  <input
                    id="seasonalEnd"
                    value={form.seasonalEnd}
                    onChange={(event) => set('seasonalEnd', event.target.value)}
                    placeholder="01-06"
                    pattern="\d{2}-\d{2}"
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="seasonalGreeting" className="field-label">Seasonal greeting</label>
                <input
                  id="seasonalGreeting"
                  value={form.seasonalGreeting}
                  onChange={(event) => set('seasonalGreeting', event.target.value)}
                  className="input"
                  maxLength={120}
                />
              </div>
              <div>
                <label htmlFor="seasonalMessage" className="field-label">Announcement / cut-off note</label>
                <input
                  id="seasonalMessage"
                  value={form.seasonalMessage}
                  onChange={(event) => set('seasonalMessage', event.target.value)}
                  className="input"
                  maxLength={200}
                />
              </div>
            </div>
            <p className="relative mt-3 text-[10px] leading-relaxed text-muted">
              The window may cross New Year (for example 11-15 to 01-06). Decorations respect reduced-motion
              preferences and never appear in the admin panel or on printed invoices.
            </p>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Invoice details</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="invoiceFooter" className="field-label">Invoice footer message</label>
                <textarea id="invoiceFooter" value={form.invoiceFooter} onChange={(event) => set('invoiceFooter', event.target.value)} className="textarea min-h-[90px]" />
              </div>
              <div>
                <label htmlFor="bankDetails" className="field-label">Bank / payment details shown on invoices</label>
                <textarea id="bankDetails" value={form.bankDetails} onChange={(event) => set('bankDetails', event.target.value)} className="textarea min-h-[90px]" placeholder="Bank name, account number, branch…" />
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Commerce</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="currency" className="field-label">Currency</label>
                <input id="currency" value={form.currency} onChange={(event) => set('currency', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="deliveryFee" className="field-label">Standard delivery fee (LKR)</label>
                <input id="deliveryFee" inputMode="decimal" value={form.deliveryFee} onChange={(event) => set('deliveryFee', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="freeDeliveryThreshold" className="field-label">Free delivery over (LKR)</label>
                <input id="freeDeliveryThreshold" inputMode="decimal" value={form.freeDeliveryThreshold} onChange={(event) => set('freeDeliveryThreshold', event.target.value)} className="input" />
                <p className="mt-1 text-[10px] text-muted">Set 0 to disable free-delivery threshold.</p>
              </div>
              <div>
                <label htmlFor="taxRate" className="field-label">Tax rate (%)</label>
                <input id="taxRate" inputMode="decimal" value={form.taxRate} onChange={(event) => set('taxRate', Number.parseFloat(event.target.value) || 0)} className="input" />
              </div>
            </div>
          </section>

          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Payment methods</h2>
            <ul className="mt-3 space-y-2">
              {form.paymentMethods.map((method) => (
                <li key={method} className="flex items-center justify-between gap-2 border border-line px-3 py-2 text-[11px]">
                  <span>{method}</span>
                  <button
                    type="button"
                    onClick={() => set('paymentMethods', form.paymentMethods.filter((entry) => entry !== method))}
                    className="text-muted hover:text-rose-ink"
                    aria-label={`Remove ${method}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <input
                value={methodDraft}
                onChange={(event) => setMethodDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addMethod();
                  }
                }}
                className="input h-9 py-1.5 text-xs"
                placeholder="Add method"
              />
              <button type="button" onClick={addMethod} className="btn btn-ghost btn-sm h-9 shrink-0">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Inventory</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="lowStockThreshold" className="field-label">Low stock alert at</label>
                <input id="lowStockThreshold" inputMode="numeric" value={form.lowStockThreshold} onChange={(event) => set('lowStockThreshold', Number.parseInt(event.target.value, 10) || 0)} className="input" />
              </div>
              <div>
                <label htmlFor="stockPolicy" className="field-label">Stock deduction policy</label>
                <select id="stockPolicy" value={form.stockPolicy} onChange={(event) => set('stockPolicy', event.target.value as SiteSettings['stockPolicy'])} className="select">
                  <option value="on_confirm">Deduct when an order is confirmed</option>
                  <option value="on_order">Deduct when an order is placed</option>
                </select>
              </div>
            </div>
          </section>

          <section className="border border-line bg-cream p-4 text-[10px] leading-relaxed text-muted">
            <p className="font-medium uppercase tracking-label text-ink">A note on branding</p>
            <p className="mt-1.5">
              The logo and business details you save here are used across the storefront, admin and every invoice.
            </p>
          </section>
        </aside>
      </div>

      <div className="mt-6 flex justify-end border-t border-line pt-5">
        <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Save className="h-3.5 w-3.5" /> Save settings</>}
        </button>
      </div>
    </form>
  );
}
