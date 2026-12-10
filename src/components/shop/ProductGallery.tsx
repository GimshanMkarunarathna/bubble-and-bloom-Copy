'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function ProductGallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];

  if (!current) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-3xl border border-line bg-blush text-xs uppercase tracking-label text-muted">
        Image coming soon
      </div>
    );
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl border border-gold/35 bg-paper p-2 shadow-lift sm:p-2.5">
        <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-blush">
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25" />
          <span className="pointer-events-none absolute bottom-3.5 right-3.5 bg-ivory/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-burgundy backdrop-blur-md">
            Wrapped by hand
          </span>
        </div>
      </div>

      {images.length > 1 && (
        <div className="mt-3.5 grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={active === index}
              className={cn(
                'relative aspect-square overflow-hidden rounded-xl border bg-blush p-0.5 transition',
                active === index
                  ? 'border-burgundy ring-2 ring-gold/55'
                  : 'border-line opacity-75 hover:border-gold hover:opacity-100',
              )}
            >
              <span className="relative block h-full w-full overflow-hidden rounded-lg">
                <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
