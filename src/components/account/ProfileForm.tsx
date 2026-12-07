'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function ProfileForm({
  initial,
}: {
  initial: { name: string; email: string | null; phone: string | null; whatsapp: string | null };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: initial.name,
    phone: initial.phone || '',
    whatsapp: initial.whatsapp || '',
    currentPassword: '',
    newPassword: '',
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const response = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save your profile.');
      toast('Your details have been updated.');
      setForm((current) => ({ ...current, currentPassword: '', newPassword: '' }));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      {error && <div role="alert" className="border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">{error}</div>}

      <section className="border border-line bg-paper p-5 sm:p-6">
        <h3 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Personal details</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="field-label">Full name</label>
            <input id="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Email address</label>
            <input value={initial.email || 'No email on file'} disabled className="input bg-cream/60" />
            <p className="mt-1 text-[10px] text-muted">Contact the studio if you need to change your email.</p>
          </div>
          <div>
            <label htmlFor="phone" className="field-label">Mobile number</label>
            <input id="phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="input" placeholder="07X XXX XXXX" />
          </div>
          <div>
            <label htmlFor="whatsapp" className="field-label">WhatsApp number</label>
            <input id="whatsapp" value={form.whatsapp} onChange={(event) => setForm({ ...form, whatsapp: event.target.value })} className="input" placeholder="+94 77 123 4567" />
          </div>
        </div>
      </section>

      <section className="border border-line bg-paper p-5 sm:p-6">
        <h3 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Change password</h3>
        <p className="mt-1 text-[11px] text-muted">Leave these blank to keep your current password.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="currentPassword" className="field-label">Current password</label>
            <input id="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="newPassword" className="field-label">New password</label>
            <input id="newPassword" type="password" autoComplete="new-password" minLength={8} value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} className="input" />
          </div>
        </div>
      </section>

      <button type="submit" disabled={saving} className="btn btn-primary">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save changes'}
      </button>
    </form>
  );
}
