'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  FolderOpen,
  ImagePlus,
  Layers,
  Loader2,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  WEBSITE_IMAGE_SECTIONS,
  type ResolvedSlotState,
  type WebsiteImageSection,
} from '@/lib/website-image-catalog';

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
  productCount: number;
  filename: string;
  width: number | null;
  height: number | null;
};

type ProductImageRow = {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
  filename: string;
  width: number | null;
  height: number | null;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  isActive: boolean;
  categoryName: string;
  images: ProductImageRow[];
};

type MediaAssetRow = {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
};

export type WebsiteImageManagerPayload = {
  slots: ResolvedSlotState[];
  categories: CategoryRow[];
  products: ProductRow[];
  mediaLibrary: MediaAssetRow[];
  updatedAt: string | null;
  publishedAt: string | null;
};

type TabKey = 'all' | WebsiteImageSection;

type LocalSlotEdit = {
  url: string;
  alt: string;
  filename: string;
  width: number | null;
  height: number | null;
};

function formatDims(width: number | null | undefined, height: number | null | undefined): string {
  if (width && height) return `${width} × ${height} px`;
  return 'Dimensions unavailable';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function uploadImageFile(file: File): Promise<{
  id: string;
  url: string;
  filename: string;
  width: number | null;
  height: number | null;
  size: number;
  mimeType: string;
}> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Image upload failed.');
  }
  return json;
}

function DropTarget({
  currentUrl,
  alt,
  aspectClass = 'aspect-[16/10]',
  uploading,
  onFileSelected,
  onOpenLibrary,
  onRemove,
  emptyLabel = 'No image assigned',
}: {
  currentUrl: string;
  alt: string;
  aspectClass?: string;
  uploading: boolean;
  onFileSelected: (file: File) => void;
  onOpenLibrary: () => void;
  onRemove?: () => void;
  emptyLabel?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);

  function handleDrop(event: React.DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={cn(
        'group relative overflow-hidden border bg-cream/70 transition',
        aspectClass,
        dragActive ? 'border-rose-ink bg-blush/50 ring-2 ring-rose-ink/30' : 'border-line',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelected(file);
          e.currentTarget.value = '';
        }}
      />

      {currentUrl ? (
        <img
          src={currentUrl}
          alt={alt}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center text-muted">
          <ImagePlus className="h-7 w-7 text-gold/70" strokeWidth={1.4} />
          <p className="mt-2 text-xs font-medium text-ink-soft">{emptyLabel}</p>
          <p className="mt-1 text-[11px] text-muted">Drag &amp; drop or choose an image file</p>
        </div>
      )}

      {uploading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-ink/60 text-white backdrop-blur-xs">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
          <span className="mt-2 text-[11px] uppercase tracking-label">Uploading to database…</span>
        </div>
      )}

      <div
        className={cn(
          'absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-1.5 bg-gradient-to-t from-ink/85 via-ink/55 to-transparent p-2.5 transition',
          currentUrl ? 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100' : 'opacity-100',
        )}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1 bg-ivory px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink shadow-sm transition hover:bg-gold"
          >
            <Upload className="h-3 w-3" />
            {currentUrl ? 'Replace' : 'Upload'}
          </button>
          <button
            type="button"
            onClick={onOpenLibrary}
            disabled={uploading}
            className="inline-flex items-center gap-1 border border-white/40 bg-ink/75 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur transition hover:border-gold hover:text-gold"
          >
            <FolderOpen className="h-3 w-3" />
            Library
          </button>
        </div>
        {currentUrl && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={uploading}
            className="inline-flex items-center gap-1 bg-rose-ink/90 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white transition hover:bg-rose-ink"
          >
            <Trash2 className="h-3 w-3" />
            Remove
          </button>
        )}
      </div>

      {dragActive && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center border-2 border-dashed border-rose-ink bg-ivory/85 text-xs font-semibold uppercase tracking-label text-rose-ink">
          Drop image to upload &amp; replace
        </div>
      )}
    </div>
  );
}

export function WebsiteImageManager({ initialData }: { initialData: WebsiteImageManagerPayload }) {
  const [data, setData] = useState<WebsiteImageManagerPayload>(initialData);
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'drafts' | 'customized'>('all');

  // Local edits for website slots
  const [slotEdits, setSlotEdits] = useState<Record<string, LocalSlotEdit>>(() => {
    const map: Record<string, LocalSlotEdit> = {};
    for (const s of initialData.slots) {
      map[s.key] = { ...s.draft };
    }
    return map;
  });

  // Local edits for categories
  const [categoryEdits, setCategoryEdits] = useState<
    Record<string, { image: string; filename: string; width: number | null; height: number | null }>
  >(() => {
    const map: Record<string, { image: string; filename: string; width: number | null; height: number | null }> = {};
    for (const c of initialData.categories) {
      map[c.id] = { image: c.image, filename: c.filename, width: c.width, height: c.height };
    }
    return map;
  });

  // Local edits for products
  const [productEdits, setProductEdits] = useState<Record<string, ProductImageRow[]>>(() => {
    const map: Record<string, ProductImageRow[]> = {};
    for (const p of initialData.products) {
      map[p.id] = p.images.map((img) => ({ ...img }));
    }
    return map;
  });

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  // Media library picker state
  const [libraryPicker, setLibraryPicker] = useState<{
    title: string;
    onSelect: (asset: MediaAssetRow) => void;
  } | null>(null);
  const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null);

  async function handleDeleteAsset(asset: MediaAssetRow) {
    if (!window.confirm(`Delete "${asset.filename}" from the media library? This cannot be undone.`)) {
      return;
    }
    setDeletingAssetId(asset.id);
    setBannerMsg(null);
    try {
      const res = await fetch(`/api/admin/media/${asset.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not delete this image.');
      setData((prev) => ({
        ...prev,
        mediaLibrary: prev.mediaLibrary.filter((item) => item.id !== asset.id),
      }));
      showSuccess(`Deleted "${asset.filename}" from the media library.`);
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Could not delete this image.');
    } finally {
      setDeletingAssetId(null);
    }
  }

  function syncFromPayload(next: WebsiteImageManagerPayload, preserveUntouched = false) {
    setData(next);
    setSlotEdits((prev) => {
      const updated: Record<string, LocalSlotEdit> = {};
      for (const s of next.slots) {
        if (preserveUntouched && prev[s.key]) {
          updated[s.key] = prev[s.key];
        } else {
          updated[s.key] = { ...s.draft };
        }
      }
      return updated;
    });
    setCategoryEdits((prev) => {
      const updated: Record<string, { image: string; filename: string; width: number | null; height: number | null }> = {};
      for (const c of next.categories) {
        if (preserveUntouched && prev[c.id]) {
          updated[c.id] = prev[c.id];
        } else {
          updated[c.id] = { image: c.image, filename: c.filename, width: c.width, height: c.height };
        }
      }
      return updated;
    });
    setProductEdits((prev) => {
      const updated: Record<string, ProductImageRow[]> = {};
      for (const p of next.products) {
        if (preserveUntouched && prev[p.id]) {
          updated[p.id] = prev[p.id];
        } else {
          updated[p.id] = p.images.map((img) => ({ ...img }));
        }
      }
      return updated;
    });
  }

  function showSuccess(text: string) {
    setBannerMsg({ tone: 'ok', text });
  }

  function showError(text: string) {
    setBannerMsg({ tone: 'err', text });
  }

  async function callApi(payload: Record<string, unknown>, successText: string, busyId: string) {
    setBusyKey(busyId);
    setBannerMsg(null);
    try {
      const res = await fetch('/api/admin/website-images', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Could not update image settings.');
      }
      syncFromPayload(json as WebsiteImageManagerPayload);
      showSuccess(successText);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusyKey(null);
    }
  }

  const dirtySlotKeys = useMemo(() => {
    const keys: string[] = [];
    for (const s of data.slots) {
      const local = slotEdits[s.key];
      if (!local) continue;
      if (local.url !== s.draft.url || local.alt !== s.draft.alt) {
        keys.push(s.key);
      }
    }
    return keys;
  }, [data.slots, slotEdits]);

  const unpublishedCount = useMemo(() => {
    return data.slots.filter((s) => {
      const local = slotEdits[s.key] ?? s.draft;
      return s.hasDraftChanges || local.url !== s.published.url || local.alt !== s.published.alt;
    }).length;
  }, [data.slots, slotEdits]);

  const customizedCount = useMemo(() => {
    return data.slots.filter((s) => s.isCustomized).length;
  }, [data.slots]);

  const query = search.trim().toLowerCase();

  const visibleSlots = useMemo(() => {
    return data.slots.filter((s) => {
      if (activeTab !== 'all' && s.section !== activeTab) return false;
      const local = slotEdits[s.key] ?? s.draft;
      const hasLocalOrDraftChange = s.hasDraftChanges || local.url !== s.published.url || local.alt !== s.published.alt;
      if (filterMode === 'drafts' && !hasLocalOrDraftChange) return false;
      if (filterMode === 'customized' && !s.isCustomized) return false;
      if (!query) return true;
      return (
        s.label.toLowerCase().includes(query) ||
        s.pageLabel.toLowerCase().includes(query) ||
        s.componentSource.toLowerCase().includes(query) ||
        (local.filename || '').toLowerCase().includes(query) ||
        local.url.toLowerCase().includes(query)
      );
    });
  }, [data.slots, activeTab, filterMode, query, slotEdits]);

  const visibleCategories = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'categories') return [];
    if (filterMode === 'drafts') {
      return data.categories.filter((c) => (categoryEdits[c.id]?.image ?? c.image) !== c.image);
    }
    return data.categories.filter((c) => {
      if (!query) return true;
      return (
        c.name.toLowerCase().includes(query) ||
        c.slug.toLowerCase().includes(query) ||
        c.filename.toLowerCase().includes(query)
      );
    });
  }, [data.categories, activeTab, filterMode, query, categoryEdits]);

  const visibleProducts = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'products') return [];
    return data.products.filter((p) => {
      const localImgs = productEdits[p.id] ?? p.images;
      const dirty = JSON.stringify(localImgs.map((i) => ({ url: i.url, alt: i.alt }))) !==
        JSON.stringify(p.images.map((i) => ({ url: i.url, alt: i.alt })));
      if (filterMode === 'drafts' && !dirty) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        (p.sku || '').toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query) ||
        localImgs.some((i) => i.filename.toLowerCase().includes(query))
      );
    });
  }, [data.products, activeTab, filterMode, query, productEdits]);

  async function handleSlotFileUpload(slotKey: string, file: File) {
    setUploadingKey(`slot:${slotKey}`);
    setBannerMsg(null);
    try {
      const uploaded = await uploadImageFile(file);
      setSlotEdits((prev) => ({
        ...prev,
        [slotKey]: {
          ...(prev[slotKey] || { alt: '' }),
          url: uploaded.url,
          filename: uploaded.filename,
          width: uploaded.width,
          height: uploaded.height,
        },
      }));
      setData((prev) => ({
        ...prev,
        mediaLibrary: [
          {
            id: uploaded.id,
            url: uploaded.url,
            filename: uploaded.filename,
            mimeType: uploaded.mimeType,
            size: uploaded.size,
            width: uploaded.width,
            height: uploaded.height,
            createdAt: new Date().toISOString(),
          },
          ...prev.mediaLibrary,
        ],
      }));
      showSuccess(`Uploaded "${uploaded.filename}". Click Save changes or Publish changes to apply.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleCategoryFileUpload(catId: string, file: File) {
    setUploadingKey(`cat:${catId}`);
    setBannerMsg(null);
    try {
      const uploaded = await uploadImageFile(file);
      setCategoryEdits((prev) => ({
        ...prev,
        [catId]: {
          image: uploaded.url,
          filename: uploaded.filename,
          width: uploaded.width,
          height: uploaded.height,
        },
      }));
      setData((prev) => ({
        ...prev,
        mediaLibrary: [
          {
            id: uploaded.id,
            url: uploaded.url,
            filename: uploaded.filename,
            mimeType: uploaded.mimeType,
            size: uploaded.size,
            width: uploaded.width,
            height: uploaded.height,
            createdAt: new Date().toISOString(),
          },
          ...prev.mediaLibrary,
        ],
      }));
      showSuccess(`Uploaded "${uploaded.filename}". Click Save changes or Publish changes to sync category card.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleProductFileUpload(prodId: string, imgIndex: number | 'new', file: File, prodName: string) {
    const key = `prod:${prodId}:${imgIndex}`;
    setUploadingKey(key);
    setBannerMsg(null);
    try {
      const uploaded = await uploadImageFile(file);
      setProductEdits((prev) => {
        const list = [...(prev[prodId] || [])];
        const newEntry: ProductImageRow = {
          id: `new_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          url: uploaded.url,
          alt: prodName,
          sortOrder: imgIndex === 'new' ? list.length : imgIndex,
          filename: uploaded.filename,
          width: uploaded.width,
          height: uploaded.height,
        };
        if (imgIndex === 'new') {
          list.push(newEntry);
        } else {
          list[imgIndex] = { ...newEntry, alt: list[imgIndex]?.alt || prodName };
        }
        return { ...prev, [prodId]: list };
      });
      setData((prev) => ({
        ...prev,
        mediaLibrary: [
          {
            id: uploaded.id,
            url: uploaded.url,
            filename: uploaded.filename,
            mimeType: uploaded.mimeType,
            size: uploaded.size,
            width: uploaded.width,
            height: uploaded.height,
            createdAt: new Date().toISOString(),
          },
          ...prev.mediaLibrary,
        ],
      }));
      showSuccess(`Uploaded "${uploaded.filename}" for ${prodName}. Click Save changes or Publish changes to sync.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingKey(null);
    }
  }

  async function saveAllDirtySlots(publish: boolean) {
    const slotsToUpdate = data.slots
      .map((s) => {
        const local = slotEdits[s.key] ?? s.draft;
        return {
          key: s.key,
          url: local.url,
          alt: local.alt,
          filename: local.filename,
          width: local.width,
          height: local.height,
          changed:
            local.url !== s.draft.url ||
            local.alt !== s.draft.alt ||
            (publish && (local.url !== s.published.url || local.alt !== s.published.alt || s.hasDraftChanges)),
        };
      })
      .filter((item) => item.changed);

    if (slotsToUpdate.length === 0 && publish) {
      await callApi({ action: 'publish_all' }, 'All website image drafts published live.', 'publish_all');
      return;
    }

    if (slotsToUpdate.length === 0) {
      showSuccess('All website image slots are already saved.');
      return;
    }

    await callApi(
      {
        action: publish ? 'publish_slots' : 'save_slots',
        slots: slotsToUpdate.map(({ changed: _changed, ...rest }) => rest),
      },
      publish
        ? `Published ${slotsToUpdate.length} website image change(s) to the live storefront.`
        : `Saved ${slotsToUpdate.length} website image draft(s). Click Publish changes to push live.`,
      publish ? 'publish_all' : 'save_all',
    );
  }

  return (
    <div className="space-y-6">
      {/* Top control & publish bar */}
      <div className="border border-line bg-paper p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-6">
            <div>
              <p className="text-[9px] uppercase tracking-label text-muted">Managed slots</p>
              <p className="mt-0.5 font-serif text-2xl tabular-nums text-ink">
                {data.slots.length + data.categories.length + data.products.length}
              </p>
            </div>
            <div className="border-l border-line pl-4">
              <p className="text-[9px] uppercase tracking-label text-muted">Pending publish</p>
              <p className={cn('mt-0.5 font-serif text-2xl tabular-nums', unpublishedCount > 0 ? 'text-rose-ink' : 'text-ink')}>
                {unpublishedCount}
              </p>
            </div>
            <div className="border-l border-line pl-4">
              <p className="text-[9px] uppercase tracking-label text-muted">Custom overrides</p>
              <p className="mt-0.5 font-serif text-2xl tabular-nums text-ink">{customizedCount}</p>
            </div>
            <div className="border-l border-line pl-4">
              <p className="text-[9px] uppercase tracking-label text-muted">DB media library</p>
              <p className="mt-0.5 font-serif text-2xl tabular-nums text-ink">{data.mediaLibrary.length}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => saveAllDirtySlots(false)}
              disabled={busyKey !== null || dirtySlotKeys.length === 0}
              className="btn btn-ghost btn-sm"
            >
              {busyKey === 'save_all' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save changes {dirtySlotKeys.length > 0 ? `(${dirtySlotKeys.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => saveAllDirtySlots(true)}
              disabled={busyKey !== null}
              className="btn btn-primary btn-sm"
            >
              {busyKey === 'publish_all' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Publish changes
            </button>
            <Link href="/" target="_blank" className="btn btn-ghost btn-sm">
              View live site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Search + Filter bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search image slot, page, filename, product, or category…"
              className="input py-2 pl-9 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All items' },
                { id: 'drafts', label: `Unpublished / edited (${unpublishedCount})` },
                { id: 'customized', label: `Customized (${customizedCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterMode(opt.id)}
                className={cn(
                  'border px-3 py-1.5 text-[10px] uppercase tracking-label transition',
                  filterMode === opt.id
                    ? 'border-ink bg-ink text-cream'
                    : 'border-line bg-cream/60 text-ink-soft hover:border-ink',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {bannerMsg && (
        <div
          role="status"
          className={cn(
            'flex items-center justify-between gap-3 border px-4 py-3 text-sm',
            bannerMsg.tone === 'ok'
              ? 'border-emerald-700/30 bg-emerald-50 text-emerald-900'
              : 'border-rose-ink/40 bg-rose/10 text-rose-ink',
          )}
        >
          <span className="flex items-center gap-2">
            {bannerMsg.tone === 'ok' && <Check className="h-4 w-4 shrink-0" />}
            {bannerMsg.text}
          </span>
          <button type="button" onClick={() => setBannerMsg(null)} aria-label="Dismiss notice">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Section tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={cn(
            'border px-3.5 py-2 text-[10px] font-medium uppercase tracking-label transition',
            activeTab === 'all'
              ? 'border-ink bg-ink text-cream'
              : 'border-line bg-paper text-ink-soft hover:border-gold hover:text-ink',
          )}
        >
          All Sections
        </button>
        {WEBSITE_IMAGE_SECTIONS.map((sec) => {
          const count =
            sec.key === 'categories'
              ? data.categories.length
              : sec.key === 'products'
                ? data.products.length + data.slots.filter((s) => s.section === 'products').length
                : data.slots.filter((s) => s.section === sec.key).length;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => setActiveTab(sec.key)}
              className={cn(
                'border px-3.5 py-2 text-[10px] font-medium uppercase tracking-label transition',
                activeTab === sec.key
                  ? 'border-ink bg-ink text-cream'
                  : 'border-line bg-paper text-ink-soft hover:border-gold hover:text-ink',
              )}
            >
              {sec.label} <span className="ml-1 opacity-65">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Storefront Section Slots */}
      {visibleSlots.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-serif text-2xl text-ink">
                {activeTab === 'all'
                  ? 'Storefront & Page Image Slots'
                  : WEBSITE_IMAGE_SECTIONS.find((s) => s.key === activeTab)?.label || 'Section Images'}
              </h2>
              <p className="text-xs text-muted">
                Drag and drop an image directly onto any preview, upload from disk, or choose from your database media library.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleSlots.map((slot) => {
              const local = slotEdits[slot.key] ?? slot.draft;
              const isLocalModified = local.url !== slot.draft.url || local.alt !== slot.draft.alt;
              const isUnpublished = slot.hasDraftChanges || local.url !== slot.published.url || local.alt !== slot.published.alt;
              const isUploading = uploadingKey === `slot:${slot.key}`;
              const isBusy = busyKey === `slot:${slot.key}`;

              return (
                <article key={slot.key} className="flex flex-col border border-line bg-paper p-4">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[9px] font-medium uppercase tracking-label text-gold-ink">
                        {slot.pageLabel}
                      </span>
                      <h3 className="mt-0.5 font-serif text-xl leading-snug text-ink">{slot.label}</h3>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]',
                        isLocalModified
                          ? 'bg-amber-100 text-amber-900'
                          : isUnpublished
                            ? 'bg-rose/15 text-rose-ink'
                            : local.url
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-cream text-muted',
                      )}
                    >
                      {isLocalModified
                        ? 'Unsaved'
                        : isUnpublished
                          ? 'Draft saved'
                          : local.url
                            ? 'Live'
                            : 'Removed'}
                    </span>
                  </div>

                  <DropTarget
                    currentUrl={local.url}
                    alt={local.alt || slot.label}
                    uploading={isUploading}
                    onFileSelected={(file) => handleSlotFileUpload(slot.key, file)}
                    onOpenLibrary={() =>
                      setLibraryPicker({
                        title: `Select image for ${slot.label}`,
                        onSelect: (asset) => {
                          setSlotEdits((prev) => ({
                            ...prev,
                            [slot.key]: {
                              ...(prev[slot.key] || { alt: slot.defaultAlt }),
                              url: asset.url,
                              filename: asset.filename,
                              width: asset.width,
                              height: asset.height,
                            },
                          }));
                        },
                      })
                    }
                    onRemove={() =>
                      setSlotEdits((prev) => ({
                        ...prev,
                        [slot.key]: {
                          ...(prev[slot.key] || { alt: slot.defaultAlt }),
                          url: '',
                          filename: 'No image',
                          width: null,
                          height: null,
                        },
                      }))
                    }
                  />

                  <div className="mt-3 grid grid-cols-2 gap-2 border-y border-line py-2.5 text-[11px]">
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-label text-muted">Filename</span>
                      <span className="block truncate font-medium text-ink" title={local.filename}>
                        {local.filename || 'No image'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-label text-muted">Dimensions</span>
                      <span className="block font-medium tabular-nums text-ink">
                        {formatDims(local.width, local.height)}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-2 text-[10px] text-muted">
                      <span>Recommended: {slot.recommendedSize} ({slot.aspectHint})</span>
                      <Link href={slot.pageHref} target="_blank" className="shrink-0 text-rose-ink hover:underline">
                        View page ↗
                      </Link>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    <div>
                      <label className="block text-[9px] uppercase tracking-label text-muted">Image URL or path</label>
                      <input
                        value={local.url}
                        onChange={(e) =>
                          setSlotEdits((prev) => ({
                            ...prev,
                            [slot.key]: {
                              ...(prev[slot.key] || { alt: slot.defaultAlt }),
                              url: e.target.value,
                              filename: e.target.value ? e.target.value.split('/').pop() || 'custom' : 'No image',
                              width: null,
                              height: null,
                            },
                          }))
                        }
                        placeholder="/images/… or https://…"
                        className="input mt-1 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-label text-muted">Alt text</label>
                      <input
                        value={local.alt}
                        onChange={(e) =>
                          setSlotEdits((prev) => ({
                            ...prev,
                            [slot.key]: {
                              ...(prev[slot.key] || { url: slot.defaultUrl, filename: '', width: null, height: null }),
                              alt: e.target.value,
                            },
                          }))
                        }
                        placeholder="Accessible description"
                        className="input mt-1 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy || isUploading}
                        onClick={() =>
                          callApi(
                            {
                              action: 'save_slots',
                              slots: [
                                {
                                  key: slot.key,
                                  url: local.url,
                                  alt: local.alt,
                                  filename: local.filename,
                                  width: local.width,
                                  height: local.height,
                                },
                              ],
                            },
                            `Saved draft for "${slot.label}".`,
                            `slot:${slot.key}`,
                          )
                        }
                        className="btn btn-ghost btn-sm px-3 py-1.5 text-[10px]"
                      >
                        <Save className="h-3 w-3" /> Save changes
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || isUploading}
                        onClick={() =>
                          callApi(
                            {
                              action: 'publish_slots',
                              slots: [
                                {
                                  key: slot.key,
                                  url: local.url,
                                  alt: local.alt,
                                  filename: local.filename,
                                  width: local.width,
                                  height: local.height,
                                },
                              ],
                            },
                            `Published "${slot.label}" to the live storefront.`,
                            `slot:${slot.key}`,
                          )
                        }
                        className="btn btn-primary btn-sm px-3 py-1.5 text-[10px]"
                      >
                        {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Publish changes
                      </button>
                    </div>

                    {slot.isCustomized && (
                      <button
                        type="button"
                        disabled={isBusy || isUploading}
                        onClick={() =>
                          callApi(
                            { action: 'reset_slot', key: slot.key, publish: true },
                            `Restored default image for "${slot.label}".`,
                            `slot:${slot.key}`,
                          )
                        }
                        title="Restore original studio image"
                        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-label text-muted hover:text-ink"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Categories Section */}
      {visibleCategories.length > 0 && (
        <section className="space-y-4 border-t border-line pt-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-serif text-2xl text-ink">Category Cover &amp; Card Images</h2>
              <p className="text-xs text-muted">
                Updates collection cards on the homepage, shop page collection header, and category filters.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {visibleCategories.map((cat) => {
              const local = categoryEdits[cat.id] ?? {
                image: cat.image,
                filename: cat.filename,
                width: cat.width,
                height: cat.height,
              };
              const isDirty = local.image !== cat.image;
              const isUploading = uploadingKey === `cat:${cat.id}`;
              const isBusy = busyKey === `cat:${cat.id}`;

              return (
                <article key={cat.id} className="flex flex-col border border-line bg-paper p-4">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[9px] uppercase tracking-label text-gold-ink">
                        Category ({cat.productCount} products)
                      </span>
                      <h3 className="mt-0.5 truncate font-serif text-xl text-ink">{cat.name}</h3>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]',
                        isDirty ? 'bg-amber-100 text-amber-900' : local.image ? 'bg-emerald-50 text-emerald-800' : 'bg-cream text-muted',
                      )}
                    >
                      {isDirty ? 'Unsaved' : local.image ? 'Live' : 'Removed'}
                    </span>
                  </div>

                  <DropTarget
                    currentUrl={local.image}
                    alt={cat.name}
                    aspectClass="aspect-[4/5]"
                    uploading={isUploading}
                    onFileSelected={(file) => handleCategoryFileUpload(cat.id, file)}
                    onOpenLibrary={() =>
                      setLibraryPicker({
                        title: `Select image for ${cat.name}`,
                        onSelect: (asset) => {
                          setCategoryEdits((prev) => ({
                            ...prev,
                            [cat.id]: {
                              image: asset.url,
                              filename: asset.filename,
                              width: asset.width,
                              height: asset.height,
                            },
                          }));
                        },
                      })
                    }
                    onRemove={() =>
                      setCategoryEdits((prev) => ({
                        ...prev,
                        [cat.id]: { image: '', filename: 'No image', width: null, height: null },
                      }))
                    }
                  />

                  <div className="mt-3 grid grid-cols-2 gap-2 border-y border-line py-2 text-[11px]">
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-label text-muted">Filename</span>
                      <span className="block truncate font-medium text-ink" title={local.filename}>
                        {local.filename || 'No image'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-label text-muted">Dimensions</span>
                      <span className="block font-medium tabular-nums text-ink">
                        {formatDims(local.width, local.height)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-[9px] uppercase tracking-label text-muted">Image URL or path</label>
                    <input
                      value={local.image}
                      onChange={(e) =>
                        setCategoryEdits((prev) => ({
                          ...prev,
                          [cat.id]: {
                            image: e.target.value,
                            filename: e.target.value ? e.target.value.split('/').pop() || 'custom' : 'No image',
                            width: null,
                            height: null,
                          },
                        }))
                      }
                      placeholder="/images/… or https://…"
                      className="input mt-1 py-1.5 text-xs"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy || isUploading}
                        onClick={() =>
                          callApi(
                            { action: 'update_category', categoryId: cat.id, image: local.image },
                            `Saved and synced image for category "${cat.name}".`,
                            `cat:${cat.id}`,
                          )
                        }
                        className="btn btn-primary btn-sm px-3 py-1.5 text-[10px]"
                      >
                        {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Save &amp; Publish
                      </button>
                    </div>
                    <Link
                      href={`/shop?category=${cat.slug}`}
                      target="_blank"
                      className="text-[10px] uppercase tracking-label text-rose-ink hover:underline"
                    >
                      View ↗
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Products Section */}
      {visibleProducts.length > 0 && (
        <section className="space-y-4 border-t border-line pt-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-serif text-2xl text-ink">Product Primary &amp; Gallery Images</h2>
              <p className="text-xs text-muted">
                Manage every product&apos;s primary card image, hover/secondary image, thumbnail strip, and product page gallery.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {visibleProducts.map((prod) => {
              const images = productEdits[prod.id] ?? prod.images;
              const isDirty =
                JSON.stringify(images.map((i) => ({ url: i.url, alt: i.alt }))) !==
                JSON.stringify(prod.images.map((i) => ({ url: i.url, alt: i.alt })));
              const isBusy = busyKey === `prod:${prod.id}`;

              return (
                <article key={prod.id} className="border border-line bg-paper p-5">
                  <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] uppercase tracking-label text-gold-ink">{prod.categoryName}</span>
                        {prod.sku && <span className="text-[10px] tabular-nums text-muted">SKU {prod.sku}</span>}
                        <span
                          className={cn(
                            'px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]',
                            isDirty ? 'bg-amber-100 text-amber-900' : 'bg-emerald-50 text-emerald-800',
                          )}
                        >
                          {isDirty ? 'Unsaved changes' : 'Synced'}
                        </span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl text-ink">{prod.name}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/product/${prod.slug}`}
                        target="_blank"
                        className="btn btn-ghost btn-sm px-3 py-1.5 text-[10px]"
                      >
                        View product <ExternalLink className="h-3 w-3" />
                      </Link>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          callApi(
                            {
                              action: 'update_product',
                              productId: prod.id,
                              images: images.map((i) => ({ url: i.url, alt: i.alt })),
                            },
                            `Saved & published ${images.length} gallery image(s) for "${prod.name}".`,
                            `prod:${prod.id}`,
                          )
                        }
                        className="btn btn-primary btn-sm px-3.5 py-1.5 text-[10px]"
                      >
                        {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Save &amp; Publish
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {images.map((imgItem, idx) => (
                      <div key={imgItem.id} className="flex flex-col border border-line bg-cream/40 p-3">
                        <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-label">
                          <span className={idx === 0 ? 'font-semibold text-rose-ink' : 'text-muted'}>
                            {idx === 0 ? 'Primary image' : idx === 1 ? 'Hover / Gallery 2' : `Gallery ${idx + 1}`}
                          </span>
                          <div className="flex items-center gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                title="Move left"
                                onClick={() =>
                                  setProductEdits((prev) => {
                                    const list = [...(prev[prod.id] || [])];
                                    const [moved] = list.splice(idx, 1);
                                    list.splice(idx - 1, 0, moved);
                                    return { ...prev, [prod.id]: list };
                                  })
                                }
                                className="inline-flex h-6 w-6 items-center justify-center border border-line bg-paper text-ink hover:border-ink"
                              >
                                <ArrowLeft className="h-3 w-3" />
                              </button>
                            )}
                            {idx < images.length - 1 && (
                              <button
                                type="button"
                                title="Move right"
                                onClick={() =>
                                  setProductEdits((prev) => {
                                    const list = [...(prev[prod.id] || [])];
                                    const [moved] = list.splice(idx, 1);
                                    list.splice(idx + 1, 0, moved);
                                    return { ...prev, [prod.id]: list };
                                  })
                                }
                                className="inline-flex h-6 w-6 items-center justify-center border border-line bg-paper text-ink hover:border-ink"
                              >
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        <DropTarget
                          currentUrl={imgItem.url}
                          alt={imgItem.alt || prod.name}
                          aspectClass="aspect-[4/5]"
                          uploading={uploadingKey === `prod:${prod.id}:${idx}`}
                          onFileSelected={(file) => handleProductFileUpload(prod.id, idx, file, prod.name)}
                          onOpenLibrary={() =>
                            setLibraryPicker({
                              title: `Replace image #${idx + 1} for ${prod.name}`,
                              onSelect: (asset) => {
                                setProductEdits((prev) => {
                                  const list = [...(prev[prod.id] || [])];
                                  list[idx] = {
                                    ...list[idx],
                                    url: asset.url,
                                    filename: asset.filename,
                                    width: asset.width,
                                    height: asset.height,
                                  };
                                  return { ...prev, [prod.id]: list };
                                });
                              },
                            })
                          }
                          onRemove={() =>
                            setProductEdits((prev) => {
                              const list = [...(prev[prod.id] || [])];
                              list.splice(idx, 1);
                              return { ...prev, [prod.id]: list };
                            })
                          }
                        />

                        <div className="mt-2.5 space-y-1 text-[11px]">
                          <p className="truncate font-medium text-ink" title={imgItem.filename}>
                            {imgItem.filename}
                          </p>
                          <p className="tabular-nums text-muted">{formatDims(imgItem.width, imgItem.height)}</p>
                          <input
                            value={imgItem.alt}
                            onChange={(e) =>
                              setProductEdits((prev) => {
                                const list = [...(prev[prod.id] || [])];
                                list[idx] = { ...list[idx], alt: e.target.value };
                                return { ...prev, [prod.id]: list };
                              })
                            }
                            placeholder="Alt text"
                            className="input mt-1 py-1 text-[11px]"
                          />
                        </div>
                      </div>
                    ))}

                    {/* Add additional gallery photo slot */}
                    <div className="flex flex-col border border-dashed border-gold/60 bg-blush/20 p-3">
                      <div className="mb-2 text-[10px] uppercase tracking-label text-gold-ink">
                        Add gallery image
                      </div>
                      <DropTarget
                        currentUrl=""
                        alt={`Add photo to ${prod.name}`}
                        aspectClass="aspect-[4/5]"
                        emptyLabel="Add photo"
                        uploading={uploadingKey === `prod:${prod.id}:new`}
                        onFileSelected={(file) => handleProductFileUpload(prod.id, 'new', file, prod.name)}
                        onOpenLibrary={() =>
                          setLibraryPicker({
                            title: `Add gallery image to ${prod.name}`,
                            onSelect: (asset) => {
                              setProductEdits((prev) => {
                                const list = [...(prev[prod.id] || [])];
                                list.push({
                                  id: `new_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  url: asset.url,
                                  alt: prod.name,
                                  sortOrder: list.length,
                                  filename: asset.filename,
                                  width: asset.width,
                                  height: asset.height,
                                });
                                return { ...prev, [prod.id]: list };
                              });
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {visibleSlots.length === 0 && visibleCategories.length === 0 && visibleProducts.length === 0 && (
        <div className="border border-line bg-paper px-6 py-16 text-center">
          <Layers className="mx-auto h-8 w-8 text-gold/70" strokeWidth={1.4} />
          <h3 className="mt-3 font-serif text-2xl text-ink">No matching images found</h3>
          <p className="mt-1 text-sm text-muted">Try clearing your search query or switching filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilterMode('all');
            }}
            className="btn btn-ghost btn-sm mt-5"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Database Media Library Modal */}
      {libraryPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close media library"
            onClick={() => setLibraryPicker(null)}
            className="absolute inset-0 bg-ink/60 backdrop-blur-xs"
          />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden border border-line bg-paper shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div>
                <p className="text-[9px] uppercase tracking-label text-gold-ink">Database Media Library</p>
                <h3 className="font-serif text-2xl text-ink">{libraryPicker.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLibraryPicker(null)}
                className="inline-flex h-9 w-9 items-center justify-center border border-line text-muted hover:text-ink"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              {data.mediaLibrary.length === 0 ? (
                <div className="py-12 text-center">
                  <ImagePlus className="mx-auto h-8 w-8 text-gold/70" strokeWidth={1.4} />
                  <p className="mt-3 font-serif text-xl text-ink">No database uploads yet</p>
                  <p className="mt-1 text-sm text-muted">
                    Drag &amp; drop or upload any new image to store it persistently in your database media library.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {data.mediaLibrary.map((asset) => (
                    <div
                      key={asset.id}
                      className="group flex flex-col border border-line bg-cream/40 p-2 transition hover:border-gold"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          libraryPicker.onSelect(asset);
                          setLibraryPicker(null);
                        }}
                        className="flex flex-col text-left"
                      >
                        <div className="aspect-square w-full overflow-hidden bg-blush">
                          <img
                            src={asset.url}
                            alt={asset.filename}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <span className="mt-2 block w-full truncate text-xs font-medium text-ink">
                          {asset.filename}
                        </span>
                        <span className="block text-[10px] tabular-nums text-muted">
                          {formatDims(asset.width, asset.height)} · {formatBytes(asset.size)}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={deletingAssetId === asset.id}
                        onClick={() => handleDeleteAsset(asset)}
                        className="mt-2 inline-flex items-center justify-center gap-1 border border-line bg-paper px-2 py-1 text-[9px] uppercase tracking-label text-muted transition hover:border-rose-ink hover:text-rose-ink disabled:opacity-60"
                      >
                        {deletingAssetId === asset.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
