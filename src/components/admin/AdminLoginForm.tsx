'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, LockKeyhole } from 'lucide-react';

export function AdminLoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not sign in.');
      router.push('/admin');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <div role="alert" className="border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">{error}</div>}
      <div>
        <label htmlFor="admin-email" className="field-label">Admin email</label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="username"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          className="input"
          placeholder="admin@bubbleandbloom.lk"
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="field-label">Password</label>
        <div className="relative">
          <input
            id="admin-password"
            type={show ? 'text' : 'password'}
            required
            autoComplete="current-password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            className="input pr-11"
          />
          <button type="button" onClick={() => setShow((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><LockKeyhole className="h-3.5 w-3.5" /> Enter the studio</>}
      </button>
      <p className="pt-2 text-center text-[10px] leading-relaxed text-muted">
        This is a secure, staff-only area. Sessions expire after 8 hours.
      </p>
    </form>
  );
}
