'use client';

import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function ContactForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', occasion: '', message: '' });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send your message.');
      setSent(true);
      toast('Your note is with the studio. We will reply shortly.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your message.');
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="flex h-full flex-col items-center justify-center border border-line bg-paper px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white">
          <Check className="h-5 w-5" />
        </span>
        <h3 className="mt-5 font-serif text-3xl">Thank you.</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
          Your note has reached our studio. We usually reply within one working day.
        </p>
        <button type="button" onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', occasion: '', message: '' }); }} className="link-underline mt-6">
          Send another note
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
      <h2 className="font-serif text-2xl">Tell us about your moment</h2>
      <p className="mt-1 text-sm text-muted">Birthdays, balloon surprises, corporate gifting, or bespoke gift boxes — we would love to help.</p>
      {error && <div role="alert" className="mt-4 rounded-xl border border-rose/40 bg-rose/5 px-3 py-2 text-xs text-rose-ink">{error}</div>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">Your name</label>
          <input id="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input" />
        </div>
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="input" />
        </div>
        <div>
          <label htmlFor="phone" className="field-label">Phone</label>
          <input id="phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="input" placeholder="07X XXX XXXX" />
        </div>
        <div>
          <label htmlFor="occasion" className="field-label">Occasion</label>
          <select id="occasion" value={form.occasion} onChange={(event) => setForm({ ...form, occasion: event.target.value })} className="select">
            <option value="">Select an occasion</option>
            {['Birthday Surprise', 'Balloon Bouquet', 'Personalised Gift Box', 'Flower & Gift Combo', 'Anniversary', 'Graduation', 'Corporate Gifting', 'Just Because'].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className="field-label">What do you have in mind?</label>
          <textarea id="message" required minLength={10} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="textarea" rows={5} />
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn btn-primary mt-5 w-full sm:w-auto">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send to the studio'}
      </button>
    </form>
  );
}
