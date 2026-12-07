'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', remember: true });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not sign you in.');
      toast('Welcome back.');
      router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : '/account');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not sign you in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <div role="alert" className="border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">{error}</div>}
      <div>
        <label htmlFor="email" className="field-label">Email address</label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Password</label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            className="input pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <label className="flex items-center gap-2.5 text-[12px] text-muted">
        <input
          type="checkbox"
          checked={form.remember}
          onChange={(event) => setForm((current) => ({ ...current, remember: event.target.checked }))}
          className="accent-rose-ink"
        />
        Keep me signed in
      </label>
      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in'}
      </button>
      <p className="pt-2 text-center text-[12px] text-muted">
        New to Bubble &amp; Bloom?{' '}
        <Link href={`/account/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="text-rose-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  );
}
