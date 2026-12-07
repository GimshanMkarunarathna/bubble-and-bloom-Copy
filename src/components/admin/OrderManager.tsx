'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, MessageCircle, Save } from 'lucide-react';
import type { OrderStatus, PaymentStatus } from '@prisma/client';
import { ORDER_STATUS_LABEL, ORDER_STATUS_ORDER, PAYMENT_STATUS_LABEL } from '@/lib/constants';
import { formatLKR } from '@/lib/money';
import { normalizeSriLankanPhone } from '@/lib/phone';
import { useToast } from '@/components/providers/ToastProvider';

type OrderForManager = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  notes: string | null;
  customerName: string;
  customerPhone: string;
  total: number;
  publicToken: string;
};

export function OrderManager({ order, paymentMethods }: { order: OrderForManager; paymentMethods: string[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.paymentStatus);
  const [paymentMethod, setPaymentMethod] = useState(order.paymentMethod || paymentMethods[0] || '');
  const [savingPayment, setSavingPayment] = useState(false);
  const [customerNotes, setCustomerNotes] = useState(order.notes || '');
  const [savingNotes, setSavingNotes] = useState(false);

  async function patch(body: Record<string, unknown>) {
    const response = await fetch(`/api/admin/orders/${order.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not update the order.');
    return data;
  }

  async function saveStatus() {
    if (status === 'CANCELLED' && !window.confirm('Cancel this order? Any deducted stock will be returned to inventory.')) return;
    setSavingStatus(true);
    try {
      await patch({ status, note: note || undefined });
      toast('Order status updated.');
      setNote('');
      router.refresh();
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Could not update the status.', 'error');
    } finally {
      setSavingStatus(false);
    }
  }

  async function savePayment() {
    setSavingPayment(true);
    try {
      await patch({ paymentStatus, paymentMethod });
      toast('Payment details updated.');
      router.refresh();
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Could not update payment.', 'error');
    } finally {
      setSavingPayment(false);
    }
  }

  async function saveNotes() {
    setSavingNotes(true);
    try {
      await patch({ customerNotes });
      toast('Internal notes saved.');
      router.refresh();
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Could not save notes.', 'error');
    } finally {
      setSavingNotes(false);
    }
  }

  function share() {
    const phone = normalizeSriLankanPhone(order.customerPhone);
    if (!phone) {
      toast('This customer does not have a valid Sri Lankan mobile number.', 'error');
      return;
    }
    const tracking = `${window.location.origin}/order/${order.publicToken}`;
    const message = [
      `Hello ${order.customerName},`,
      '',
      `A little update on order ${order.orderNumber} from Bubble & Bloom.`,
      '',
      `Status: ${ORDER_STATUS_LABEL[order.status]}`,
      `Order total: ${formatLKR(order.total)}`,
      '',
      'Track your order here:',
      tracking,
      '',
      'Warm regards,',
      'Bubble & Bloom',
    ].join('\n');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }

  return (
    <div className="space-y-5">
      <section className="border border-line bg-paper p-5">
        <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Update status</h2>
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="order-status" className="field-label">Order status</label>
            <select id="order-status" value={status} onChange={(event) => setStatus(event.target.value as OrderStatus)} className="select">
              {ORDER_STATUS_ORDER.map((entry) => <option key={entry} value={entry}>{ORDER_STATUS_LABEL[entry]}</option>)}
              <option value="CANCELLED">{ORDER_STATUS_LABEL.CANCELLED}</option>
            </select>
          </div>
          <div>
            <label htmlFor="order-note" className="field-label">Note for the timeline</label>
            <input id="order-note" value={note} onChange={(event) => setNote(event.target.value)} className="input" placeholder="Optional update note" />
          </div>
          <button type="button" onClick={saveStatus} disabled={savingStatus} className="btn btn-primary btn-sm w-full">
            {savingStatus ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Save className="h-3.5 w-3.5" /> Save status</>}
          </button>
        </div>
      </section>

      <section className="border border-line bg-paper p-5">
        <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Payment</h2>
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="payment-status" className="field-label">Payment status</label>
            <select id="payment-status" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus)} className="select">
              {(Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[]).map((entry) => (
                <option key={entry} value={entry}>{PAYMENT_STATUS_LABEL[entry]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="payment-method" className="field-label">Payment method</label>
            <select id="payment-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="select">
              {paymentMethods.map((method) => <option key={method}>{method}</option>)}
            </select>
          </div>
          <button type="button" onClick={savePayment} disabled={savingPayment} className="btn btn-ghost btn-sm w-full">
            {savingPayment ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save payment'}
          </button>
        </div>
      </section>

      <section className="border border-line bg-paper p-5">
        <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Internal notes</h2>
        <textarea value={customerNotes} onChange={(event) => setCustomerNotes(event.target.value)} className="textarea mt-3 min-h-[90px]" placeholder="Notes for the studio team…" />
        <button type="button" onClick={saveNotes} disabled={savingNotes} className="btn btn-ghost btn-sm mt-3 w-full">
          {savingNotes ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save notes'}
        </button>
      </section>

      <button type="button" onClick={share} className="btn btn-ghost btn-sm w-full">
        <MessageCircle className="h-3.5 w-3.5" /> Share status on WhatsApp
      </button>
      <p className="text-center text-[9px] leading-relaxed text-muted">
        Opens WhatsApp with a pre-written message. Nothing is sent automatically.
      </p>
    </div>
  );
}
