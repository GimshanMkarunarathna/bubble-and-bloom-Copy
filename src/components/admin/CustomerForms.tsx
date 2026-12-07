'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, X } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

type CustomerInitial = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  notes: string | null;
};

function fields(form: Record<string, string>, setForm: (updater: (current: Record<string, string>) => Record<string, string>) => void) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="customer-name">Name</label>
        <input id="customer-name" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="input" />
      </div>
      <div>
        <label className="field-label" htmlFor="customer-email">Email</label>
        <input id="customer-email" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="input" />
      </div>
      <div>
        <label className="field-label" htmlFor="customer-phone">Phone</label>
        <input id="customer-phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="input" placeholder="07X XXX XXXX" />
      </div>
      <div>
        <label className="field-label" htmlFor="customer-whatsapp">WhatsApp</label>
        <input id="customer-whatsapp" value={form.whatsapp} onChange={(event) => setForm((current) => ({ ...current, whatsapp: event.target.value }))} className="input" />
      </div>
      <div>
        <label className="field-label" htmlFor="customer-password">Password {form.id ? '(optional)' : '(to allow sign in)'}</label>
        <input id="customer-password" type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} className="input" minLength={8} autoComplete="new-password" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="customer-notes">Internal notes</label>
        <textarea id="customer-notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} className="textarea min-h-[80px]" />
      </div>
    </div>
  );
}

export function AddCustomerButton() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<Record<string, string>>({ name: '', email: '', phone: '', whatsapp: '', notes: '', password: '' });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/admin/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not add the customer.');
      toast('Customer added.');
      setOpen(false);
      setForm({ name: '', email: '', phone: '', whatsapp: '', notes: '', password: '' });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not add the customer.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary btn-sm">
        <Plus className="h-3.5 w-3.5" /> Add customer
      </button>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto bg-paper p-6 shadow-lift sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Add customer</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={submit} className="mt-5 space-y-4">
              {error && <p className="border border-rose/40 bg-rose/5 px-3 py-2 text-xs text-rose-ink">{error}</p>}
              {fields(form, setForm)}
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add customer'}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export function CustomerEditForm({ initial }: { initial: CustomerInitial }) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<Record<string, string>>({
    id: initial.id,
    name: initial.name,
    email: initial.email || '',
    phone: initial.phone || '',
    whatsapp: initial.whatsapp || '',
    notes: initial.notes || '',
    password: '',
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/customers/${initial.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save the customer.');
      toast('Customer updated.');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the customer.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="border border-line bg-paper p-5">
      <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Customer details</h2>
      {error && <p className="mt-3 border border-rose/40 bg-rose/5 px-3 py-2 text-xs text-rose-ink">{error}</p>}
      <div className="mt-4">{fields(form, setForm)}</div>
      <button type="submit" disabled={saving} className="btn btn-primary btn-sm mt-4">
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save customer'}
      </button>
    </form>
  );
}
