/**
 * Sri Lankan mobile number helpers.
 * Accepts 0771234567, +94 77 123 4567, 94771234567, 771234567.
 */
export function normalizeSriLankanPhone(input: string | null | undefined): string | null {
  if (!input) return null;
  const cleaned = input.trim().replace(/[^\d+]/g, '');
  let digits = cleaned;
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('00')) digits = digits.slice(2);

  if (/^0(7[0-8])\d{7}$/.test(digits)) return `94${digits.slice(1)}`;
  if (/^94(7[0-8])\d{7}$/.test(digits)) return digits;
  if (/^(7[0-8])\d{7}$/.test(digits)) return `94${digits}`;
  return null;
}

export function isValidSriLankanMobile(input: string | null | undefined): boolean {
  return normalizeSriLankanPhone(input) !== null;
}

export function formatSriLankanPhone(input: string | null | undefined): string {
  const n = normalizeSriLankanPhone(input);
  if (!n) return input || '';
  return `+${n.slice(0, 2)} ${n.slice(2, 4)} ${n.slice(4, 7)} ${n.slice(7)}`;
}

export function whatsappLink(phone: string, message: string): string | null {
  const number = normalizeSriLankanPhone(phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
