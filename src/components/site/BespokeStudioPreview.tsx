'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, PenLine, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const WRAP_MOODS = [
  {
    key: 'burgundy',
    label: 'Burgundy Velvet',
    swatch: '#5B1725',
    note: 'Deep burgundy grosgrain ribbon with brushed champagne wax seal and cream cotton stationery.',
  },
  {
    key: 'champagne',
    label: 'Champagne Silk',
    swatch: '#D6B477',
    note: 'Hand-pressed gold foil monogram paired with champagne satin bows and warm ivory tissue.',
  },
  {
    key: 'blush',
    label: 'Soft Blush Satin',
    swatch: '#F3DFDC',
    note: 'Romantic blush tissue layers wrapped in pearl ribbon with handwritten keepsake cards.',
  },
];

export function BespokeStudioPreview({
  showcaseUrl,
  showcaseAlt,
}: {
  showcaseUrl?: string;
  showcaseAlt?: string;
}) {
  const [moodIndex, setMoodIndex] = useState(0);
  const mood = WRAP_MOODS[moodIndex];

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
      <div>
        <p className="eyebrow mb-3.5">Bespoke Personalisation</p>
        <h2 className="display text-[clamp(2.2rem,4.4vw,3.6rem)] text-ink">
          Three Ribbons. <em className="italic text-wine">One Gesture.</em>
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          Names pressed in brushed gold foil, keepsake boxes wrapped to your palette, and handwritten notes sealed in wax for one person alone.
        </p>

        {/* Interactive Wrapping Finish Selector */}
        <div className="mt-7 rounded-2xl border border-line bg-paper p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              Select Ribbon &amp; Seal Pairing
            </span>
            <span className="text-xs font-medium text-burgundy">{mood.label}</span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {WRAP_MOODS.map((entry, idx) => (
              <button
                key={entry.key}
                type="button"
                onClick={() => setMoodIndex(idx)}
                aria-pressed={moodIndex === idx}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition',
                  moodIndex === idx
                    ? 'border-burgundy bg-burgundy text-cream shadow-soft'
                    : 'border-line-strong bg-cream text-ink-soft hover:border-gold',
                )}
              >
                <span
                  aria-hidden
                  className="h-3 w-3 rounded-full border border-white/60 shadow-sm"
                  style={{ backgroundColor: entry.swatch }}
                />
                {entry.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">{mood.note}</p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { icon: PenLine, title: 'Custom Name Foil', copy: 'Initials or names styled cleanly on lids & keepsake cards.' },
            { icon: Heart, title: 'Wax-Sealed Notes', copy: 'Every gift includes handwritten stationery sealed by hand.' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-paper/85 p-5">
              <item.icon className="h-5 w-5 text-wine" />
              <h3 className="mt-3 font-serif text-xl text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.copy}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/shop?category=personalized-gifts" className="btn btn-primary">
            Shop Personalized Gifts <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            <Sparkles className="h-4 w-4 text-gold-ink" /> Request Bespoke Box
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-gold/35 bg-paper p-3 shadow-lift">
        <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-blush">
          {showcaseUrl && (
            <Image
              src={showcaseUrl}
              alt={showcaseAlt || 'Monogrammed keepsake gift box with velvet ribbon and wax-sealed letter'}
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-chocolate/65 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/40 bg-ivory/90 px-4 py-3 backdrop-blur-md">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
                Studio Finish Preview
              </p>
              <p className="font-serif text-lg text-ink">{mood.label}</p>
            </div>
            <span
              className="h-7 w-7 rounded-full border-2 border-white shadow-soft"
              style={{ backgroundColor: mood.swatch }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
