'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, SlidersHorizontal, X } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function StockAdjustButton({ id, name, stock }: { id: string; name: string; stock: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [delta, setDelta] = useState('10');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/admin/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, delta: Number.parseInt(delta, 10) || 0, note }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not adjust stock.');
      toast(`Stock for ${name} is now ${data.product.stock}.`);
      setOpen(false);
      setNote('');
      router.refresh();
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Could not adjust stock.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-label text-rose-ink">
        <SlidersHorizontal className="h-3 w-3" /> Adjust
      </button>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/40 p-5">
          <div className="w-full max-w-sm bg-paper p-6 shadow-lift">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl">Adjust stock</h3>
                <p className="mt-1 text-[11px] text-muted">{name} · currently {stock}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={save} className="mt-5 space-y-3">
              <div>
                <label htmlFor="delta" className="field-label">Adjustment (+ receive / − remove)</label>
                <input id="delta" value={delta} onChange={(event) => setDelta(event.target.value)} inputMode="numeric" className="input" />
                <p className="mt-1 text-[10px] text-muted">New stock: {Math.max(0, stock + (Number.parseInt(delta, 10) || 0))}</p>
              </div>
              <div>
                <label htmlFor="stock-note" className="field-label">Reason / note</label>
                <input id="stock-note" value={note} onChange={(event) => setNote(event.target.value)} className="input" placeholder="New delivery received" />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm flex-1">
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save adjustment'}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
