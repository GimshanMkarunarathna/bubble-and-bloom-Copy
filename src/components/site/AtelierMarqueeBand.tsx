const PHRASES = [
  'Colombo Luxury Gifting Atelier',
  'Sculptural Helium Balloon Bouquets',
  'Velvet-Ribbon Luxury Gift Boxes',
  'Brushed Gold-Foil Monograms',
  'Eternal Silk Rose Combos',
  'Hand-Delivered Across Sri Lanka',
];

export function AtelierMarqueeBand() {
  const repeated = [...PHRASES, ...PHRASES];

  return (
    <div
      aria-label="Bubble & Bloom craft highlights"
      className="relative overflow-hidden border-y border-gold/25 bg-burgundy py-3.5 text-cream"
    >
      <div className="marquee-track flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
        {repeated.map((phrase, idx) => (
          <div key={`${phrase}-${idx}`} className="flex items-center gap-8">
            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-cream/90">
              {phrase}
            </span>
            <span aria-hidden className="text-[10px] text-gold">
              ◆
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
