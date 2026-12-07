'use client';

import { useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart, cartKey } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatLKR } from '@/lib/money';
import { cn } from '@/lib/utils';

type Option = { id: string; name: string; type: string; values: string | null; required: boolean };

export function ProductPurchase({
  product,
  options,
  image,
}: {
  product: { id: string; slug: string; name: string; price: number; stock: number };
  options: Option[];
  image: string;
}) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const option of options) {
      initial[option.name] =
        option.type === 'select' && option.values ? option.values.split(',')[0].trim() : '';
    }
    return initial;
  });

  const soldOut = product.stock <= 0;
  const max = Math.max(1, Math.min(product.stock, 50));

  function addToBag() {
    setError('');
    const chosen = options
      .map((option) => ({ name: option.name, value: (values[option.name] || '').trim() }))
      .filter((option) => option.value.length > 0);

    for (const option of options) {
      if (option.required && !values[option.name]?.trim()) {
        setError(`Please complete “${option.name}”.`);
        return;
      }
      if (option.type === 'select' && option.values && values[option.name]) {
        const allowed = option.values.split(',').map((value) => value.trim());
        if (!allowed.includes(values[option.name])) {
          setError(`Please choose a valid ${option.name}.`);
          return;
        }
      }
    }

    addItem({
      key: cartKey(product.id, chosen),
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image,
      price: product.price,
      quantity,
      options: chosen,
    });
    toast(`${product.name} added to your bag.`);
  }

  return (
    <div className="mt-6">
      <div className="space-y-5">
        {options.map((option) => (
          <div key={option.id}>
            <label htmlFor={`option-${option.id}`} className="field-label flex items-center gap-1">
              {option.name}
              {option.required && <span className="text-rose-ink">*</span>}
            </label>
            {option.type === 'select' && option.values ? (
              <div className="flex flex-wrap gap-2">
                {option.values.split(',').map((value) => {
                  const trimmed = value.trim();
                  const selected = values[option.name] === trimmed;
                  return (
                    <button
                      key={trimmed}
                      type="button"
                      onClick={() => setValues((current) => ({ ...current, [option.name]: trimmed }))}
                      className={cn(
                        'border px-4 py-2.5 text-[11px] transition',
                        selected
                          ? 'border-gold bg-gold/15 text-chocolate shadow-[inset_0_0_0_1px_rgba(216,180,119,.55)]'
                          : 'border-line-strong bg-paper text-ink-soft hover:border-gold hover:text-ink',
                      )}
                      aria-pressed={selected}
                    >
                      {trimmed}
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                id={`option-${option.id}`}
                value={values[option.name] || ''}
                onChange={(event) => setValues((current) => ({ ...current, [option.name]: event.target.value }))}
                placeholder={`Add your ${option.name.toLowerCase()}`}
                className="input"
                maxLength={120}
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <div className="flex h-[50px] items-center justify-between border border-line-strong bg-paper px-1 sm:w-32">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="inline-flex h-10 w-9 items-center justify-center text-ink hover:text-rose-ink disabled:opacity-40"
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="text-sm">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(max, value + 1))}
            className="inline-flex h-10 w-9 items-center justify-center text-ink hover:text-rose-ink disabled:opacity-40"
            disabled={quantity >= max}
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <button type="button" onClick={addToBag} disabled={soldOut} className="btn btn-primary h-[50px] flex-1">
          <ShoppingBag className="h-4 w-4" />
          {soldOut ? 'Sold out' : `Add to bag · ${formatLKR(product.price * quantity)}`}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 border border-rose/30 bg-rose/5 px-3 py-2 text-xs text-rose-ink">
          {error}
        </p>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        {soldOut
          ? 'This piece is currently sold out. Contact the studio for the next available date.'
          : product.stock <= 5
            ? `Only ${product.stock} left in the studio — made and wrapped to order.`
            : 'Made to order in our Colombo studio. Delivery is scheduled with you after checkout.'}
      </p>
    </div>
  );
}
