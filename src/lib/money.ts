export function formatAmount(cents: number): string {
  const value = Math.round((cents || 0) / 100);
  return new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 }).format(value);
}

export function formatLKR(cents: number): string {
  return `Rs ${formatAmount(cents)}`;
}

/** Convert a rupee input (string or number) to integer cents. */
export function toCents(value: string | number): number {
  const n = typeof value === 'number' ? value : Number.parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

export function formatRupeesInput(cents: number): string {
  const value = cents / 100;
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}
