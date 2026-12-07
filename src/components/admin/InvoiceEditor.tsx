'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';
import { formatLKR, toCents } from '@/lib/money';
import { formatRupeesInput } from '@/lib/money';

type CustomerOption = { id: string; name: string; phone: string | null; email: string | null; address: string | null };
type ProductOption = { id: string; name: string; price: number; sku: string | null };

export type InvoiceInitial = {
  id?: string;
  invoiceNumber?: string;
  orderId?: string | null;
  customerId?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  items: { productId: string; name: string; description: string; quantity: number; unitPrice: number }[];
  discount: number;
  deliveryFee: number;
  amountPaid: number;
  paymentMethod: string;
  notes: string;
  footerNote: string;
  dueDate: string;
  issuedAt: string;
};

type Row = {
  key: string;
  productId: string;
  name: string;
  description: string;
  quantity: string;
  unitPrice: string;
};

let counter = 0;
const newRow = (): Row => ({ key: `row-${Date.now()}-${counter++}`, productId: '', name: '', description: '', quantity: '1', unitPrice: '' });

export function InvoiceEditor({
  customers,
  products,
  settings,
  initial,
}: {
  customers: CustomerOption[];
  products: ProductOption[];
  settings: { taxRate: number; paymentMethods: string[]; invoiceFooter: string };
  initial: InvoiceInitial;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customerId: initial.customerId || '',
    orderId: initial.orderId || '',
    customerName: initial.customerName,
    customerPhone: initial.customerPhone,
    customerEmail: initial.customerEmail,
    customerAddress: initial.customerAddress,
    discount: initial.discount ? formatRupeesInput(initial.discount) : '',
    deliveryFee: initial.deliveryFee ? formatRupeesInput(initial.deliveryFee) : '',
    amountPaid: initial.amountPaid ? formatRupeesInput(initial.amountPaid) : '',
    paymentMethod: initial.paymentMethod || settings.paymentMethods[0] || '',
    notes: initial.notes,
    footerNote: initial.footerNote || settings.invoiceFooter,
    dueDate: initial.dueDate,
    issuedAt: initial.issuedAt,
  });
  const [rows, setRows] = useState<Row[]>(
    initial.items.length > 0
      ? initial.items.map((item) => ({
          key: `row-${Date.now()}-${counter++}`,
          productId: item.productId,
          name: item.name,
          description: item.description,
          quantity: String(item.quantity),
          unitPrice: formatRupeesInput(item.unitPrice),
        }))
      : [newRow()],
  );

  const subtotal = useMemo(
    () => rows.reduce((sum, row) => sum + toCents(row.unitPrice || '0') * (Number.parseInt(row.quantity, 10) || 0), 0),
    [rows],
  );
  const discount = Math.min(toCents(form.discount || '0'), subtotal);
  const deliveryFee = toCents(form.deliveryFee || '0');
  const tax = Math.round(((subtotal - discount) * settings.taxRate) / 100);
  const total = subtotal - discount + deliveryFee + tax;
  const amountPaid = Math.min(toCents(form.amountPaid || '0'), total);
  const balance = Math.max(0, total - amountPaid);
  const paymentLabel = amountPaid <= 0 ? 'Unpaid' : amountPaid >= total ? 'Paid' : 'Partially paid';

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function chooseProduct(key: string, productId: string) {
    const product = products.find((entry) => entry.id === productId);
    updateRow(key, {
      productId,
      ...(product ? { name: product.name, unitPrice: formatRupeesInput(product.price) } : {}),
    });
  }

  function chooseCustomer(customerId: string) {
    const customer = customers.find((entry) => entry.id === customerId);
    setForm((current) => ({
      ...current,
      customerId,
      ...(customer
        ? {
            customerName: customer.name,
            customerPhone: customer.phone || current.customerPhone,
            customerEmail: customer.email || '',
            customerAddress: customer.address || current.customerAddress,
          }
        : {}),
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const cleanRows = rows.filter((row) => row.name.trim() && Number.parseInt(row.quantity, 10) > 0);
    if (cleanRows.length === 0) {
      setError('Add at least one invoice item.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...(initial.id ? { id: initial.id } : {}),
        customerId: form.customerId,
        orderId: form.orderId,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail,
        customerAddress: form.customerAddress,
        items: cleanRows.map((row) => ({
          productId: row.productId,
          name: row.name,
          description: row.description,
          quantity: Number.parseInt(row.quantity, 10) || 1,
          unitPrice: toCents(row.unitPrice || '0'),
        })),
        discount: toCents(form.discount || '0'),
        deliveryFee: toCents(form.deliveryFee || '0'),
        amountPaid: toCents(form.amountPaid || '0'),
        paymentMethod: form.paymentMethod,
        notes: form.notes,
        footerNote: form.footerNote,
        dueDate: form.dueDate,
        issuedAt: form.issuedAt,
      };
      const response = await fetch('/api/admin/invoices', {
        method: initial.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save the invoice.');
      toast(initial.id ? 'Invoice updated. The previous version was saved to audit history.' : 'Invoice created.');
      router.push(`/admin/invoices/${data.invoice.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the invoice.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/invoices" className="text-[9px] uppercase tracking-label text-muted hover:text-rose-ink">← Invoices</Link>
          <h1 className="admin-heading mt-2">{initial.id ? `Edit ${initial.invoiceNumber}` : 'Create invoice'}</h1>
          <p className="mt-1 text-[12px] text-muted">
            {initial.id ? 'Changes create an audit snapshot of the previous version.' : 'Manual bill with custom items, delivery and payment details.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={initial.id ? `/admin/invoices/${initial.id}` : '/admin/invoices'} className="btn btn-ghost btn-sm">Cancel</Link>
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Save className="h-3.5 w-3.5" /> Save invoice</>}
          </button>
        </div>
      </div>

      {error && <div role="alert" className="mt-5 border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">{error}</div>}

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Customer</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="customer-select" className="field-label">Select existing customer</label>
                <select id="customer-select" value={form.customerId} onChange={(event) => chooseCustomer(event.target.value)} className="select">
                  <option value="">New or guest customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>{customer.name}{customer.phone ? ` · ${customer.phone}` : ''}</option>
                  ))}
                </select>
                <p className="mt-1 text-[10px] text-muted">Or enter details below — a customer profile is created automatically if needed.</p>
              </div>
              <div>
                <label htmlFor="invoice-name" className="field-label">Customer name *</label>
                <input id="invoice-name" required value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} className="input" />
              </div>
              <div>
                <label htmlFor="invoice-phone" className="field-label">Phone *</label>
                <input id="invoice-phone" required value={form.customerPhone} onChange={(event) => setForm({ ...form, customerPhone: event.target.value })} className="input" />
              </div>
              <div>
                <label htmlFor="invoice-email" className="field-label">Email</label>
                <input id="invoice-email" type="email" value={form.customerEmail} onChange={(event) => setForm({ ...form, customerEmail: event.target.value })} className="input" />
              </div>
              <div>
                <label htmlFor="invoice-address" className="field-label">Billing address</label>
                <input id="invoice-address" value={form.customerAddress} onChange={(event) => setForm({ ...form, customerAddress: event.target.value })} className="input" />
              </div>
            </div>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Invoice items</h2>
                <p className="mt-1 text-[10px] text-muted">Choose a product or write a custom line.</p>
              </div>
              <button type="button" onClick={() => setRows((current) => [...current, newRow()])} className="btn btn-ghost btn-sm">
                <Plus className="h-3.5 w-3.5" /> Add item
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {rows.map((row, index) => (
                <div key={row.key} className="border border-line p-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_110px_100px_auto]">
                    <div>
                      <label className="field-label">Product / item name</label>
                      <input value={row.name} onChange={(event) => updateRow(row.key, { name: event.target.value })} className="input h-9 py-1.5 text-xs" placeholder="Item name" />
                    </div>
                    <div>
                      <label className="field-label">Qty</label>
                      <input value={row.quantity} onChange={(event) => updateRow(row.key, { quantity: event.target.value })} inputMode="numeric" className="input h-9 py-1.5 text-xs" />
                    </div>
                    <div>
                      <label className="field-label">Unit price</label>
                      <input value={row.unitPrice} onChange={(event) => updateRow(row.key, { unitPrice: event.target.value })} inputMode="decimal" className="input h-9 py-1.5 text-xs" placeholder="0" />
                    </div>
                    <div className="flex items-end pb-1">
                      <button type="button" onClick={() => setRows((current) => current.length === 1 ? [newRow()] : current.filter((entry) => entry.key !== row.key))} className="text-muted hover:text-rose-ink" aria-label={`Remove item ${index + 1}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <select value={row.productId} onChange={(event) => chooseProduct(row.key, event.target.value)} className="select h-8 py-1 text-[10px]">
                      <option value="">Custom item</option>
                      {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                    </select>
                    <input value={row.description} onChange={(event) => updateRow(row.key, { description: event.target.value })} className="input h-8 py-1 text-[10px]" placeholder="Description (optional)" />
                  </div>
                  <p className="mt-1.5 text-right text-[10px] text-muted">
                    Line total {formatLKR(toCents(row.unitPrice || '0') * (Number.parseInt(row.quantity, 10) || 0))}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Notes & terms</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="invoice-issued" className="field-label">Issue date</label>
                <input id="invoice-issued" type="date" value={form.issuedAt} onChange={(event) => setForm({ ...form, issuedAt: event.target.value })} className="input" />
              </div>
              <div>
                <label htmlFor="invoice-due" className="field-label">Due date</label>
                <input id="invoice-due" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="invoice-notes" className="field-label">Notes shown on invoice</label>
                <textarea id="invoice-notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} className="textarea min-h-[80px]" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="invoice-footer" className="field-label">Invoice footer</label>
                <textarea id="invoice-footer" value={form.footerNote} onChange={(event) => setForm({ ...form, footerNote: event.target.value })} className="textarea min-h-[70px]" />
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Summary</h2>
            <div className="mt-4 space-y-2.5 text-[12px]">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatLKR(subtotal)}</span></div>
              <div>
                <label htmlFor="invoice-discount" className="field-label">Discount (LKR)</label>
                <input id="invoice-discount" value={form.discount} onChange={(event) => setForm({ ...form, discount: event.target.value })} inputMode="decimal" className="input h-9 py-1.5 text-xs" placeholder="0" />
              </div>
              <div>
                <label htmlFor="invoice-delivery" className="field-label">Delivery (LKR)</label>
                <input id="invoice-delivery" value={form.deliveryFee} onChange={(event) => setForm({ ...form, deliveryFee: event.target.value })} inputMode="decimal" className="input h-9 py-1.5 text-xs" placeholder="0" />
              </div>
              {settings.taxRate > 0 && <div className="flex justify-between"><span className="text-muted">Tax ({settings.taxRate}%)</span><span>{formatLKR(tax)}</span></div>}
              <div className="flex justify-between border-t border-line pt-2.5 text-base font-medium"><span>Total</span><span>{formatLKR(total)}</span></div>
              <div>
                <label htmlFor="invoice-paid" className="field-label">Amount paid (LKR)</label>
                <input id="invoice-paid" value={form.amountPaid} onChange={(event) => setForm({ ...form, amountPaid: event.target.value })} inputMode="decimal" className="input h-9 py-1.5 text-xs" placeholder="0" />
              </div>
              <div className="flex justify-between text-[11px]"><span className="text-muted">Balance</span><span className="font-medium">{formatLKR(balance)}</span></div>
              <div className="flex justify-between text-[11px]"><span className="text-muted">Status</span><span>{paymentLabel}</span></div>
            </div>
            <div className="mt-4">
              <label htmlFor="invoice-method" className="field-label">Payment method</label>
              <select id="invoice-method" value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value })} className="select">
                {settings.paymentMethods.map((method) => <option key={method}>{method}</option>)}
              </select>
            </div>
          </section>

          <section className="border border-line bg-cream p-4 text-[10px] leading-relaxed text-muted">
            <p className="font-medium uppercase tracking-label text-ink">A note on numbering</p>
            <p className="mt-1.5">
              A unique invoice number is generated automatically. Edits preserve an audit snapshot of the previous invoice.
            </p>
          </section>

          {initial.orderId && (
            <Link href={`/admin/orders/${initial.orderId}`} className="flex items-center gap-2 border border-line bg-paper px-4 py-3 text-[10px] uppercase tracking-label text-rose-ink">
              <ArrowLeft className="h-3 w-3" /> Linked to order
            </Link>
          )}
        </aside>
      </div>

      <div className="mt-6 flex justify-end gap-2 border-t border-line pt-5">
        <Link href={initial.id ? `/admin/invoices/${initial.id}` : '/admin/invoices'} className="btn btn-ghost btn-sm">Cancel</Link>
        <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Save className="h-3.5 w-3.5" /> Save invoice</>}
        </button>
      </div>
    </form>
  );
}
