'use client';

import { useState } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function NewsletterForm({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Newsletter subscriber',
          email,
          occasion: 'Newsletter',
          message: 'Please add me to the Bubble & Bloom mailing list for new collections and seasonal edits.',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not add you to the list.');
      setSent(true);
      toast('You are on the list. Welcome to the bloom.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not add you to the list.');
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div
        className={
          tone === 'dark'
            ? 'flex items-center gap-3 border border-gold/40 bg-white/5 px-5 py-4 text-cream'
            : 'flex items-center gap-3 border border-gold/40 bg-blush/40 px-5 py-4 text-ink'
        }
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-chocolate">
          <Check className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-label">You are on the list</p>
          <p className={tone === 'dark' ? 'mt-0.5 text-[11px] text-cream/70' : 'mt-0.5 text-[11px] text-muted'}>
            Seasonal edits and studio notes, a few times a year.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          className={
            tone === 'dark'
              ? 'w-full border border-white/20 bg-white/5 px-4 py-3 text-sm text-cream outline-none transition placeholder:text-cream/45 focus:border-gold focus:ring-2 focus:ring-gold/20'
              : 'input'
          }
        />
        <button type="submit" disabled={loading} className={tone === 'dark' ? 'btn btn-gold shrink-0' : 'btn btn-primary shrink-0'}>
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <>Join the list <ArrowRight className="h-3.5 w-3.5" /></>}
        </button>
      </div>
      {error && <p className="mt-2 text-[11px] text-rose-ink">{error}</p>}
      <p className={tone === 'dark' ? 'mt-3 text-[9px] uppercase tracking-label text-cream/40' : 'mt-3 text-[9px] uppercase tracking-label text-muted'}>
        Occasional notes only. No noise.
      </p>
    </form>
  );
}
