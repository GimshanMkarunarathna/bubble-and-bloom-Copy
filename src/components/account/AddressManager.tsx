'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, MapPin, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { SRI_LANKA_DISTRICTS } from '@/lib/geo';
import { useToast } from '@/components/providers/ToastProvider';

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

const emptyForm = {
  label: 'Home',
  line1: '',
  line2: '',
  city: '',
  district: 'Colombo',
  postalCode: '',
  phone: '',
  isDefault: false,
};

export function AddressManager({ initial }: { initial: Address[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState<Address | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function startAdd() {
    setEditing(null);
    setForm({ ...emptyForm, isDefault: initial.length === 0 });
    setOpen(true);
    setError('');
  }

  function startEdit(address: Address) {
    setEditing(address);
    setForm({
      label: address.label,
      line1: address.line1,
      line2: address.line2 || '',
      city: address.city,
      district: address.district || 'Colombo',
      postalCode: address.postalCode || '',
      phone: address.phone,
      isDefault: address.isDefault,
    });
    setOpen(true);
    setError('');
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(editing ? `/api/account/addresses/${editing.id}` : '/api/account/addresses', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save the address.');
      toast(editing ? 'Address updated.' : 'Address saved.');
      setOpen(false);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the address.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(address: Address) {
    if (!window.confirm(`Remove the “${address.label}” address?`)) return;
    const response = await fetch(`/api/account/addresses/${address.id}`, { method: 'DELETE' });
    if (response.ok) {
      toast('Address removed.', 'info');
      router.refresh();
    } else {
      toast('Could not remove this address.', 'error');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <h2 className="font-serif text-3xl">Addresses</h2>
          <p className="mt-1 text-[12px] text-muted">Saved delivery details for a quicker checkout.</p>
        </div>
        <button type="button" onClick={startAdd} className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add address
        </button>
      </div>

      {initial.length === 0 ? (
        <div className="mt-8 flex flex-col items-center border border-dashed border-line-strong bg-paper px-6 py-14 text-center">
          <MapPin className="h-7 w-7 text-gold" />
          <p className="mt-4 font-serif text-2xl">No saved addresses</p>
          <p className="mt-1 max-w-sm text-sm text-muted">Add an address now, or at your next checkout.</p>
          <button type="button" onClick={startAdd} className="btn btn-sm mt-5">Add your first address</button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {initial.map((address) => (
            <div key={address.id} className="border border-line bg-paper p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <p className="text-[10px] font-medium uppercase tracking-label">{address.label}</p>
                  {address.isDefault && <span className="badge !px-2 !py-0.5"><Star className="h-2.5 w-2.5" /> Default</span>}
                </div>
                <div className="flex items-center gap-2 text-muted">
                  <button type="button" onClick={() => startEdit(address)} aria-label={`Edit ${address.label}`} className="hover:text-rose-ink">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => remove(address)} aria-label={`Delete ${address.label}`} className="hover:text-rose-ink">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
                {address.line1}
                {address.line2 && <><br />{address.line2}</>}
                <br />{address.city}{address.district ? `, ${address.district}` : ''}{address.postalCode ? ` ${address.postalCode}` : ''}
              </p>
              <p className="mt-2 text-[11px] text-muted">{address.phone}</p>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto bg-paper p-6 shadow-lift animate-fade-up sm:p-8">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">{editing ? 'Edit address' : 'Add address'}</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={save} className="mt-5 space-y-4">
              {error && <p className="border border-rose/40 bg-rose/5 px-3 py-2 text-xs text-rose-ink">{error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="label">Label</label>
                  <input id="label" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} className="input" required />
                </div>
                <div>
                  <label className="field-label" htmlFor="phone">Phone</label>
                  <input id="phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="input" placeholder="07X XXX XXXX" required />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="line1">Address line 1</label>
                <input id="line1" value={form.line1} onChange={(event) => setForm({ ...form, line1: event.target.value })} className="input" required />
              </div>
              <div>
                <label className="field-label" htmlFor="line2">Address line 2</label>
                <input id="line2" value={form.line2} onChange={(event) => setForm({ ...form, line2: event.target.value })} className="input" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="city">City</label>
                  <input id="city" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="input" required />
                </div>
                <div>
                  <label className="field-label" htmlFor="district">District</label>
                  <select id="district" value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })} className="select">
                    {SRI_LANKA_DISTRICTS.map((district) => <option key={district}>{district}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="postalCode">Postal code</label>
                <input id="postalCode" value={form.postalCode} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} className="input" />
              </div>
              <label className="flex items-center gap-2.5 text-[12px] text-muted">
                <input type="checkbox" checked={form.isDefault} onChange={(event) => setForm({ ...form, isDefault: event.target.checked })} className="accent-rose-ink" />
                Make this my default address
              </label>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? 'Save changes' : 'Add address'}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
