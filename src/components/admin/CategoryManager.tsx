'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  sortOrder: number;
  isActive: boolean;
  products: number;
};

const empty = { name: '', slug: '', description: '', image: '', sortOrder: 0, isActive: true };

export function CategoryManager({ initial }: { initial: Category[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  function startAdd() {
    setEditing(null);
    setForm({ ...empty, sortOrder: initial.length + 1 });
    setError('');
    setOpen(true);
  }

  function startEdit(category: Category) {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      image: category.image || '',
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
    setError('');
    setOpen(true);
  }

  async function upload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed.');
      setForm((current) => ({ ...current, image: data.url }));
      toast('Image uploaded.');
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/admin/categories', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, ...(editing ? { id: editing.id } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save the collection.');
      toast(editing ? 'Collection updated.' : 'Collection created.');
      setOpen(false);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the collection.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Delete the “${category.name}” collection?`)) return;
    const response = await fetch(`/api/admin/categories?id=${category.id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) {
      toast(data.error || 'Could not delete this collection.', 'error');
      return;
    }
    toast('Collection deleted.', 'info');
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Catalogue</p>
          <h1 className="admin-heading mt-2">Categories</h1>
          <p className="mt-1 text-[12px] text-muted">{initial.length} collections · Curate how the shop is browsed.</p>
        </div>
        <button type="button" onClick={startAdd} className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add collection
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {initial.map((category) => (
          <article key={category.id} className="group overflow-hidden border border-line bg-paper">
            <div className="relative aspect-[16/9] bg-blush">
              {category.image ? (
                <Image src={category.image} alt={category.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-[9px] uppercase tracking-label text-muted">No image</div>
              )}
              {!category.isActive && <span className="absolute left-2 top-2 bg-ink/85 px-2 py-1 text-[7px] uppercase tracking-label text-white">Hidden</span>}
              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button type="button" onClick={() => startEdit(category)} className="flex h-7 w-7 items-center justify-center bg-paper/95 text-ink" aria-label={`Edit ${category.name}`}>
                  <Pencil className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => remove(category)} className="flex h-7 w-7 items-center justify-center bg-paper/95 text-rose-ink" aria-label={`Delete ${category.name}`}>
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl">{category.name}</h2>
                  <p className="mt-0.5 text-[9px] uppercase tracking-label text-muted">/{category.slug}</p>
                </div>
                <span className="badge !px-2 !py-0.5 !text-[8px]">{category.products} products</span>
              </div>
              {category.description && <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted">{category.description}</p>}
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                <span className="text-[9px] text-muted">Order {category.sortOrder}</span>
                <button type="button" onClick={() => startEdit(category)} className="text-[9px] uppercase tracking-label text-rose-ink">Edit</button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto bg-paper p-6 shadow-lift sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">{editing ? 'Edit collection' : 'Add collection'}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={save} className="mt-5 space-y-4">
              {error && <p className="border border-rose/40 bg-rose/5 px-3 py-2 text-xs text-rose-ink">{error}</p>}
              <div>
                <label className="field-label" htmlFor="cat-name">Name</label>
                <input id="cat-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input" />
              </div>
              <div>
                <label className="field-label" htmlFor="cat-slug">Slug</label>
                <input id="cat-slug" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="input" placeholder="auto-generated" />
              </div>
              <div>
                <label className="field-label" htmlFor="cat-description">Description</label>
                <textarea id="cat-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="textarea min-h-[80px]" />
              </div>
              <div>
                <label className="field-label" htmlFor="cat-image">Image URL</label>
                <div className="flex gap-2">
                  <input id="cat-image" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="input" placeholder="/images/…" />
                  <label className="btn btn-ghost btn-sm h-[46px] shrink-0 cursor-pointer">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />} Upload
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = ''; }} />
                  </label>
                </div>
                {form.image && <div className="relative mt-3 h-28 w-full overflow-hidden bg-blush"><Image src={form.image} alt="" fill sizes="400px" className="object-cover" /></div>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="cat-sort">Sort order</label>
                  <input id="cat-sort" inputMode="numeric" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number.parseInt(event.target.value, 10) || 0 })} className="input" />
                </div>
                <label className="flex items-end gap-2 pb-3 text-[11px] text-ink-soft">
                  <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="accent-rose-ink" />
                  Visible in shop
                </label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? 'Save changes' : 'Add collection'}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
