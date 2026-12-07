'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function ProductGallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];

  if (!current) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center border border-line bg-blush text-xs uppercase tracking-label text-muted">
        Image coming soon
      </div>
    );
  }

  return (
    <div>
      <div className="relative border border-gold/25 bg-paper p-1.5 shadow-soft sm:p-2">
        <div className="group relative aspect-[4/5] overflow-hidden bg-blush">
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-3 border border-white/20" />
          <span className="pointer-events-none absolute bottom-3 right-3 bg-ivory/90 px-2.5 py-1 text-[8px] uppercase tracking-label text-gold-ink backdrop-blur">
            Wrapped by hand
          </span>
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={active === index}
              className={cn(
                'relative aspect-square overflow-hidden border bg-blush p-0.5 transition',
                active === index ? 'border-gold' : 'border-transparent hover:border-line-strong',
              )}
            >
              <span className="relative block h-full w-full overflow-hidden">
                <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
