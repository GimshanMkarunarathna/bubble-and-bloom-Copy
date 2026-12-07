'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';
import { toCents, formatRupeesInput, formatLKR } from '@/lib/money';
import { slugify } from '@/lib/utils';

type Category = { id: string; name: string };
type ImageEntry = { url: string; alt: string };
type OptionEntry = { name: string; type: 'select' | 'text'; values: string; required: boolean };

type InitialProduct = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  shortDescription: string | null;
  description: string;
  categoryId: string;
  price: number;
  costPrice: number | null;
  stock: number;
  lowStockAt: number | null;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  images: { url: string; alt: string | null }[];
  options: { name: string; type: string; values: string | null; required: boolean }[];
};

export function ProductEditor({ categories, product }: { categories: Category[]; product?: InitialProduct }) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [form, setForm] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    sku: product?.sku || '',
    shortDescription: product?.shortDescription || '',
    description: product?.description || '',
    categoryId: product?.categoryId || categories[0]?.id || '',
    price: product ? formatRupeesInput(product.price) : '',
    costPrice: product?.costPrice ? formatRupeesInput(product.costPrice) : '',
    stock: product ? String(product.stock) : '0',
    lowStockAt: product?.lowStockAt ? String(product.lowStockAt) : '',
    isActive: product?.isActive ?? true,
    isFeatured: product?.isFeatured ?? false,
    isNewArrival: product?.isNewArrival ?? false,
  });
  const [images, setImages] = useState<ImageEntry[]>(
    product?.images.map((image) => ({ url: image.url, alt: image.alt || '' })) || [],
  );
  const [options, setOptions] = useState<OptionEntry[]>(
    product?.options.map((option) => ({
      name: option.name,
      type: option.type === 'text' ? 'text' : 'select',
      values: option.values || '',
      required: option.required,
    })) || [],
  );

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed.');
      setImages((current) => [...current, { url: data.url, alt: form.name }]);
      toast('Image uploaded.');
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  }

  function addImageUrl() {
    if (!imageUrl.trim()) return;
    setImages((current) => [...current, { url: imageUrl.trim(), alt: form.name }]);
    setImageUrl('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (images.length === 0) {
      setError('Add at least one product image.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...(product ? { id: product.id } : {}),
        name: form.name,
        slug: form.slug || slugify(form.name),
        sku: form.sku,
        shortDescription: form.shortDescription,
        description: form.description,
        categoryId: form.categoryId,
        price: toCents(form.price),
        costPrice: form.costPrice ? toCents(form.costPrice) : null,
        stock: Number.parseInt(form.stock, 10) || 0,
        lowStockAt: form.lowStockAt ? Number.parseInt(form.lowStockAt, 10) : null,
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isNewArrival: form.isNewArrival,
        images,
        options,
      };
      const response = await fetch('/api/admin/products', {
        method: product ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save the product.');
      toast(product ? 'Product updated.' : 'Product created.');
      router.push('/admin/products');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the product.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/products" className="text-[9px] uppercase tracking-label text-muted hover:text-rose-ink">← Products</Link>
          <h1 className="admin-heading mt-2">{product ? 'Edit product' : 'Add product'}</h1>
          <p className="mt-1 text-[12px] text-muted">{product ? 'Update details, imagery and stock.' : 'Create a new gift for the collection.'}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products" className="btn btn-ghost btn-sm">Cancel</Link>
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : product ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </div>

      {error && <div role="alert" className="mt-5 border border-rose/40 bg-rose/5 px-4 py-3 text-sm text-rose-ink">{error}</div>}

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Product details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="field-label">Product name *</label>
                <input id="name" required value={form.name} onChange={(event) => set('name', event.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="slug" className="field-label">URL slug</label>
                <input id="slug" value={form.slug} onChange={(event) => set('slug', event.target.value)} className="input" placeholder="auto-generated" />
              </div>
              <div>
                <label htmlFor="sku" className="field-label">SKU</label>
                <input id="sku" value={form.sku} onChange={(event) => set('sku', event.target.value)} className="input" placeholder="BB-021" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="shortDescription" className="field-label">Short description</label>
                <input id="shortDescription" value={form.shortDescription} onChange={(event) => set('shortDescription', event.target.value)} className="input" maxLength={240} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="description" className="field-label">Full description *</label>
                <textarea id="description" required value={form.description} onChange={(event) => set('description', event.target.value)} className="textarea min-h-[150px]" />
              </div>
            </div>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Images</h2>
            <p className="mt-1 text-[11px] text-muted">The first image is the main product image. Upload or paste an image URL.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <div key={`${image.url}-${index}`} className="group relative aspect-square overflow-hidden border border-line bg-blush">
                  <Image src={image.url} alt={image.alt || 'Product image'} fill sizes="200px" className="object-cover" />
                  {index === 0 && <span className="absolute left-2 top-2 bg-paper px-1.5 py-0.5 text-[7px] uppercase tracking-label">Main</span>}
                  <button
                    type="button"
                    onClick={() => setImages((current) => current.filter((_, entryIndex) => entryIndex !== index))}
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center bg-ink/80 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center border border-dashed border-line-strong bg-cream/40 text-muted transition hover:border-ink">
                {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                <span className="mt-2 text-[8px] uppercase tracking-label">{uploading ? 'Uploading…' : 'Upload image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) upload(file);
                    event.target.value = '';
                  }}
                />
              </label>
            </div>
            <div className="mt-3 flex gap-2">
              <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://… or /images/…" className="input h-9 py-1.5 text-xs" />
              <button type="button" onClick={addImageUrl} className="btn btn-ghost btn-sm h-9 shrink-0">Add URL</button>
            </div>
          </section>

          <section className="border border-line bg-paper p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Options & personalisation</h2>
                <p className="mt-1 text-[11px] text-muted">Choices the customer makes before adding to bag.</p>
              </div>
              <button
                type="button"
                onClick={() => setOptions((current) => [...current, { name: '', type: 'select', values: '', required: false }])}
                className="btn btn-ghost btn-sm"
              >
                <Plus className="h-3.5 w-3.5" /> Add option
              </button>
            </div>
            {options.length === 0 ? (
              <p className="mt-5 border border-dashed border-line px-4 py-5 text-center text-[11px] text-muted">No options. Customers can add this gift directly.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {options.map((option, index) => (
                  <div key={index} className="grid gap-2 border border-line p-3 sm:grid-cols-[1fr_120px_1fr_auto] sm:items-end">
                    <div>
                      <label className="field-label">Name</label>
                      <input
                        value={option.name}
                        onChange={(event) => setOptions((current) => current.map((entry, i) => i === index ? { ...entry, name: event.target.value } : entry))}
                        className="input h-9 py-1.5 text-xs"
                        placeholder="Gift wrap"
                      />
                    </div>
                    <div>
                      <label className="field-label">Type</label>
                      <select
                        value={option.type}
                        onChange={(event) => setOptions((current) => current.map((entry, i) => i === index ? { ...entry, type: event.target.value as 'select' | 'text' } : entry))}
                        className="select h-9 py-1.5 text-xs"
                      >
                        <option value="select">Select</option>
                        <option value="text">Text</option>
                      </select>
                    </div>
                    <div>
                      <label className="field-label">{option.type === 'select' ? 'Values (comma separated)' : 'Placeholder note'}</label>
                      <input
                        value={option.values}
                        onChange={(event) => setOptions((current) => current.map((entry, i) => i === index ? { ...entry, values: event.target.value } : entry))}
                        className="input h-9 py-1.5 text-xs"
                        placeholder={option.type === 'select' ? 'Classic, Signature, Luxe' : 'Name to personalise'}
                        disabled={option.type === 'text'}
                      />
                    </div>
                    <div className="flex items-center gap-2 pb-1">
                      <label className="flex items-center gap-1.5 whitespace-nowrap text-[9px] uppercase tracking-label text-muted">
                        <input
                          type="checkbox"
                          checked={option.required}
                          onChange={(event) => setOptions((current) => current.map((entry, i) => i === index ? { ...entry, required: event.target.checked } : entry))}
                          className="accent-rose-ink"
                        />
                        Required
                      </label>
                      <button type="button" onClick={() => setOptions((current) => current.filter((_, i) => i !== index))} className="text-muted hover:text-rose-ink" aria-label="Remove option">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Pricing & stock</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="price" className="field-label">Selling price (LKR) *</label>
                <input id="price" required inputMode="decimal" value={form.price} onChange={(event) => set('price', event.target.value)} className="input" placeholder="8500" />
                {form.price && <p className="mt-1 text-[10px] text-muted">{formatLKR(toCents(form.price))}</p>}
              </div>
              <div>
                <label htmlFor="costPrice" className="field-label">Cost price (LKR)</label>
                <input id="costPrice" inputMode="decimal" value={form.costPrice} onChange={(event) => set('costPrice', event.target.value)} className="input" placeholder="Optional" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="stock" className="field-label">Stock</label>
                  <input id="stock" inputMode="numeric" value={form.stock} onChange={(event) => set('stock', event.target.value)} className="input" />
                </div>
                <div>
                  <label htmlFor="lowStockAt" className="field-label">Low stock at</label>
                  <input id="lowStockAt" inputMode="numeric" value={form.lowStockAt} onChange={(event) => set('lowStockAt', event.target.value)} className="input" placeholder="5" />
                </div>
              </div>
            </div>
          </section>

          <section className="border border-line bg-paper p-5">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Organisation</h2>
            <div className="mt-4">
              <label htmlFor="categoryId" className="field-label">Collection *</label>
              <select id="categoryId" required value={form.categoryId} onChange={(event) => set('categoryId', event.target.value)} className="select">
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </div>
            <div className="mt-4 space-y-2.5">
              {[
                { key: 'isActive' as const, label: 'Visible in shop' },
                { key: 'isFeatured' as const, label: 'Featured on homepage' },
                { key: 'isNewArrival' as const, label: 'Mark as new arrival' },
              ].map((toggle) => (
                <label key={toggle.key} className="flex items-center gap-2.5 text-[11px] text-ink-soft">
                  <input type="checkbox" checked={form[toggle.key]} onChange={(event) => set(toggle.key, event.target.checked)} className="accent-rose-ink" />
                  {toggle.label}
                </label>
              ))}
            </div>
          </section>

          <section className="border border-line bg-cream p-5">
            <p className="text-[9px] uppercase tracking-label text-muted">Storefront preview</p>
            <p className="mt-2 font-serif text-xl">{form.name || 'Product name'}</p>
            <p className="mt-1 text-[12px] text-muted">{form.shortDescription || 'Short description appears here.'}</p>
            <p className="mt-3 text-sm font-medium">{formatLKR(toCents(form.price || '0'))}</p>
          </section>
        </aside>
      </div>

      <div className="mt-6 flex justify-end gap-2 border-t border-line pt-5">
        <Link href="/admin/products" className="btn btn-ghost btn-sm">Cancel</Link>
        <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Upload className="h-3.5 w-3.5" /> {product ? 'Save changes' : 'Create product'}</>}
        </button>
      </div>
    </form>
  );
}
