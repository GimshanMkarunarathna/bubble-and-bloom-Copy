'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCheck, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function MarkMessagesRead({ count }: { count: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  if (count === 0) return null;

  async function markRead() {
    setSaving(true);
    try {
      const response = await fetch('/api/admin/notifications', { method: 'PATCH' });
      if (!response.ok) throw new Error('Could not update enquiries.');
      toast('Enquiries marked as read.');
      router.refresh();
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Could not update enquiries.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <button type="button" onClick={markRead} disabled={saving} className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-label text-rose-ink">
      {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCheck className="h-3 w-3" />}
      Mark read
    </button>
  );
}
