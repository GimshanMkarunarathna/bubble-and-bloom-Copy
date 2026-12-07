import { prisma } from '@/lib/prisma';

export type StockPolicy = 'on_order' | 'on_confirm';
export type SeasonalTheme = 'christmas' | 'none';

export type SiteSettings = {
  brandName: string;
  tagline: string;
  logoUrl: string;
  contactPhone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  currency: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  taxRate: number;
  paymentMethods: string[];
  invoiceFooter: string;
  bankDetails: string;
  lowStockThreshold: number;
  stockPolicy: StockPolicy;
  seasonalEnabled: boolean;
  seasonalTheme: SeasonalTheme;
  seasonalStart: string;
  seasonalEnd: string;
  seasonalGreeting: string;
  seasonalMessage: string;
};

export const defaultSettings: SiteSettings = {
  brandName: 'Bubble & Bloom',
  tagline: 'Gifts, Balloons & Celebrations',
  logoUrl: '',
  contactPhone: '+94 71 130 8487',
  whatsappNumber: '94711308487',
  email: 'hello@bubbleandbloom.lk',
  address: 'Colombo, Sri Lanka',
  instagram: 'https://instagram.com',
  tiktok: 'https://tiktok.com',
  facebook: 'https://facebook.com',
  currency: 'LKR',
  deliveryFee: 45000,
  freeDeliveryThreshold: 1500000,
  taxRate: 0,
  paymentMethods: ['Cash on Delivery', 'Bank Transfer', 'Card on Delivery'],
  invoiceFooter:
    'Thank you for choosing Bubble & Bloom. Every gift is made with care — we hope it brings a little joy.',
  bankDetails: '',
  lowStockThreshold: 5,
  stockPolicy: 'on_confirm',
  seasonalEnabled: false,
  seasonalTheme: 'none',
  seasonalStart: '11-15',
  seasonalEnd: '01-06',
  seasonalGreeting: 'Holiday Collection at Bubble & Bloom',
  seasonalMessage: 'Order early for bespoke gift & balloon delivery across Sri Lanka',
};

type SettingsRow = { data: unknown };

export async function getSettings(): Promise<SiteSettings> {
  try {
    const row = (await prisma.siteSetting.findUnique({ where: { id: 1 } })) as SettingsRow | null;
    if (!row || typeof row.data !== 'object' || row.data === null) return defaultSettings;
    return mergeSettings(row.data as Record<string, unknown>);
  } catch {
    return defaultSettings;
  }
}

export function mergeSettings(data: Record<string, unknown>): SiteSettings {
  const merged = { ...defaultSettings, ...data } as SiteSettings;
  return {
    ...merged,
    paymentMethods: Array.isArray(merged.paymentMethods)
      ? merged.paymentMethods.map(String).filter(Boolean)
      : defaultSettings.paymentMethods,
    stockPolicy: merged.stockPolicy === 'on_order' ? 'on_order' : 'on_confirm',
    deliveryFee: Number(merged.deliveryFee) || 0,
    freeDeliveryThreshold: Number(merged.freeDeliveryThreshold) || 0,
    taxRate: Number(merged.taxRate) || 0,
    lowStockThreshold: Number(merged.lowStockThreshold) || 0,
    seasonalEnabled: merged.seasonalEnabled !== false,
    seasonalTheme: merged.seasonalTheme === 'none' ? 'none' : 'christmas',
    seasonalStart: normalizeMonthDay(merged.seasonalStart) || defaultSettings.seasonalStart,
    seasonalEnd: normalizeMonthDay(merged.seasonalEnd) || defaultSettings.seasonalEnd,
    seasonalGreeting: String(merged.seasonalGreeting || defaultSettings.seasonalGreeting).slice(0, 120),
    seasonalMessage: String(merged.seasonalMessage || defaultSettings.seasonalMessage).slice(0, 200),
  };
}

export async function updateSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSettings();
  const next = mergeSettings({ ...current, ...patch });
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: { data: next },
    create: { id: 1, data: next },
  });
  return next;
}

/** Accepts `MM-DD` and normalises it; returns an empty string when invalid. */
export function normalizeMonthDay(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = value.trim().match(/^(\d{1,2})-(\d{1,2})$/);
  if (!match) return '';
  const month = Number(match[1]);
  const day = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return '';
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Seasonal decorations are only shown inside the configured annual window.
 * Windows that cross New Year (for example 15 Nov – 6 Jan) are supported.
 */
export function isSeasonActive(
  settings: Pick<SiteSettings, 'seasonalEnabled' | 'seasonalTheme' | 'seasonalStart' | 'seasonalEnd'>,
  date = new Date(),
): boolean {
  if (!settings.seasonalEnabled || settings.seasonalTheme === 'none') return false;
  const start = normalizeMonthDay(settings.seasonalStart);
  const end = normalizeMonthDay(settings.seasonalEnd);
  if (!start || !end) return false;
  const today = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  if (start <= end) return today >= start && today <= end;
  return today >= start || today <= end;
}
