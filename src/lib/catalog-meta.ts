/**
 * Optional promotional pricing metadata for storefront display.
 * Prices are stored in cents (LKR * 100) to match Product.price.
 */
const COMPARE_AT_PRICE_BY_SLUG: Record<string, number> = {
  'blush-balloon-cloud': 990000,
  'golden-champagne-balloon-bouquet': 1480000,
  'golden-hour-gift-set': 1750000,
  'pastel-celebration-bundle': 1650000,
  'monogram-keepsake-box': 1850000,
  'noir-and-gold-gift-box': 3150000,
  'sweet-serenity-hamper': 2150000,
  'blush-rose-gift-combo': 2190000,
  'signature-studio-gift-hamper': 2490000,
};

export function getCompareAtPrice(slug: string, currentPrice: number): number | null {
  const original = COMPARE_AT_PRICE_BY_SLUG[slug];
  if (!original || original <= currentPrice) return null;
  return original;
}

export function getDiscountPercent(slug: string, currentPrice: number): number | null {
  const original = getCompareAtPrice(slug, currentPrice);
  if (!original) return null;
  const pct = Math.round(((original - currentPrice) / original) * 100);
  return pct > 0 ? pct : null;
}
