'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BadgePercent, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';
import { formatLKR, formatRupeesInput, toCents } from '@/lib/money';
import { formatDate, toDateInput } from '@/lib/utils';

type Promotion = {
  id: string;
  code: string;
  type: string;
  value: number;
  minSubtotal: number;
  isActive: boolean;
  expiresAt: string | null;
};

const empty = { code: '', type: 'PERCENT', value: '', minSubtotal: '', isActive: true, expiresAt: '' };

export function PromotionManager({ initial }: { initial: Promotion[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [promotions, setPromotions] = useState(initial);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function startEdit(promotion: Promotion) {
    setEditingId(promotion.id);
    setForm({
      code: promotion.code,
      type: promotion.type === 'FIXED' ? 'FIXED' : 'PERCENT',
      value: promotion.type === 'FIXED' ? formatRupeesInput(promotion.value) : String(promotion.value),
      minSubtotal: formatRupeesInput(promotion.minSubtotal),
      isActive: promotion.isActive,
      expiresAt: toDateInput(promotion.expiresAt),
    });
    setError('');
  }

  function reset() {
    setEditingId(null);
    setForm(empty);
    setError('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        code: form.code,
        type: form.type,
        value: form.type === 'FIXED' ? toCents(form.value || '0') : Number.parseInt(form.value, 10) || 0,
        minSubtotal: toCents(form.minSubtotal || '0'),
        isActive: form.isActive,
        expiresAt: form.expiresAt,
      };
      const response = await fetch('/api/admin/promotions', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save the promotion.');
      const saved: Promotion = {
        ...data.promotion,
        expiresAt: data.promotion.expiresAt || null,
      };
      setPromotions((current) => editingId ? current.map((entry) => entry.id === editingId ? saved : entry) : [saved, ...current]);
      toast(editingId ? 'Promotion updated.' : 'Promotion created.');
      reset();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the promotion.');
    } finally {
      setSaving(false);
    }
  }

  async function toggle(promotion: Promotion) {
    const response = await fetch('/api/admin/promotions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: promotion.id,
        code: promotion.code,
        type: promotion.type,
        value: promotion.value,
        minSubtotal: promotion.minSubtotal,
        isActive: !promotion.isActive,
        expiresAt: toDateInput(promotion.expiresAt),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      toast(data.error || 'Could not update the promotion.', 'error');
      return;
    }
    setPromotions((current) => current.map((entry) => entry.id === promotion.id ? { ...entry, isActive: !entry.isActive } : entry));
    toast(promotion.isActive ? 'Promotion paused.' : 'Promotion activated.');
    router.refresh();
  }

  async function remove(promotion: Promotion) {
    if (!window.confirm(`Delete the “${promotion.code}” promo code?`)) return;
    const response = await fetch(`/api/admin/promotions?id=${promotion.id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) {
      toast(data.error || 'Could not delete the promotion.', 'error');
      return;
    }
    setPromotions((current) => current.filter((entry) => entry.id !== promotion.id));
    if (editingId === promotion.id) reset();
    toast('Promotion deleted.');
    router.refresh();
  }

  return (
    <section className="mt-5 border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-label text-gold-ink">
            <BadgePercent className="h-3.5 w-3.5" /> Promotions &amp; discounts
          </p>
          <p className="mt-1 text-[11px] text-muted">
            Promo codes customers can apply at checkout. Percentage or fixed-amount discounts.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="overflow-x-auto">
          {promotions.length === 0 ? (
            <p className="border border-dashed border-line px-4 py-8 text-center text-[11px] text-muted">No promo codes yet.</p>
          ) : (
            <table className="table-luxe min-w-[560px]">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Minimum spend</th>
                  <th>Expires</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {promotions.map((promotion) => (
                  <tr key={promotion.id}>
                    <td className="text-[11px] font-medium tracking-[0.08em]">{promotion.code}</td>
                    <td className="text-[11px]">
                      {promotion.type === 'PERCENT' ? `${promotion.value}% off` : `${formatLKR(promotion.value)} off`}
                    </td>
                    <td className="text-[10px] text-muted">{promotion.minSubtotal > 0 ? formatLKR(promotion.minSubtotal) : 'None'}</td>
                    <td className="text-[10px] text-muted">{promotion.expiresAt ? formatDate(promotion.expiresAt) : 'No expiry'}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggle(promotion)}
                        className={promotion.isActive ? 'text-[9px] uppercase tracking-label text-emerald-700' : 'text-[9px] uppercase tracking-label text-muted'}
                      >
                        {promotion.isActive ? 'Active' : 'Paused'}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-3">
                        <button type="button" onClick={() => startEdit(promotion)} className="text-muted hover:text-ink" aria-label={`Edit ${promotion.code}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => remove(promotion)} className="text-muted hover:text-rose-ink" aria-label={`Delete ${promotion.code}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form onSubmit={submit} className="border border-line bg-cream/40 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-medium uppercase tracking-label">{editingId ? 'Edit promotion' : 'Add promotion'}</h3>
            {editingId && (
              <button type="button" onClick={reset} className="text-muted hover:text-ink" aria-label="Cancel editing">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {error && <p className="mt-3 border border-rose/40 bg-rose/5 px-3 py-2 text-[11px] text-rose-ink">{error}</p>}
          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="promo-code" className="field-label">Code</label>
              <input id="promo-code" required value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} className="input h-9 py-1.5 text-xs uppercase" placeholder="BLOOM10" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="promo-type" className="field-label">Type</label>
                <select id="promo-type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className="select h-9 py-1.5 text-xs">
                  <option value="PERCENT">Percentage</option>
                  <option value="FIXED">Fixed amount</option>
                </select>
              </div>
              <div>
                <label htmlFor="promo-value" className="field-label">{form.type === 'PERCENT' ? 'Percent (%)' : 'Amount (LKR)'}</label>
                <input id="promo-value" required inputMode="decimal" value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} className="input h-9 py-1.5 text-xs" placeholder={form.type === 'PERCENT' ? '10' : '500'} />
              </div>
            </div>
            <div>
              <label htmlFor="promo-min" className="field-label">Minimum spend (LKR)</label>
              <input id="promo-min" inputMode="decimal" value={form.minSubtotal} onChange={(event) => setForm({ ...form, minSubtotal: event.target.value })} className="input h-9 py-1.5 text-xs" placeholder="0" />
            </div>
            <div>
              <label htmlFor="promo-expiry" className="field-label">Expiry date</label>
              <input id="promo-expiry" type="date" value={form.expiresAt} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} className="input h-9 py-1.5 text-xs" />
            </div>
            <label className="flex items-center gap-2 text-[11px] text-ink-soft">
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="accent-rose-ink" />
              Active
            </label>
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm w-full">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Plus className="h-3.5 w-3.5" /> {editingId ? 'Save promotion' : 'Add promotion'}</>}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
