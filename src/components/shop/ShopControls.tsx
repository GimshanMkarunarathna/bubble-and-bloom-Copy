'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PRODUCT_SORTS } from '@/lib/geo';

export function ShopControls({ total, categoryCount }: { total: number; categoryCount: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const sort = params.get('sort') || 'featured';
  const q = params.get('q') || '';
  const [searchValue, setSearchValue] = useState(q);

  useEffect(() => {
    setSearchValue(q);
  }, [q]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    startTransition(() => router.push(`/shop?${next.toString()}`, { scroll: false }));
  }

  return (
    <div className="flex flex-col gap-4 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-label text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {total} {total === 1 ? 'gift' : 'gifts'}
        </span>
        {categoryCount > 0 && (
          <span className="text-[10px] uppercase tracking-label text-muted">in {categoryCount} collections</span>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update('q', searchValue.trim());
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            name="q"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search gifts"
            aria-label="Search gifts"
            className="input h-10 w-full py-2 pl-9 pr-3 text-xs sm:w-56"
          />
        </form>
        <label className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-label text-muted">Sort</span>
          <select
            value={sort}
            onChange={(event) => update('sort', event.target.value)}
            className="select h-10 w-full py-2 text-xs sm:w-48"
            aria-label="Sort gifts"
            disabled={pending}
          >
            {PRODUCT_SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
