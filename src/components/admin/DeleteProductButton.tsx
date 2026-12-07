'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete or archive “${name}”? Products with order history are archived to preserve records.`)) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not remove the product.');
      toast(data.archived ? 'Product archived to preserve order history.' : 'Product deleted.');
      router.refresh();
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Could not remove the product.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={remove} disabled={loading} aria-label={`Delete ${name}`} className="text-muted transition hover:text-rose-ink">
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
    </button>
  );
}
