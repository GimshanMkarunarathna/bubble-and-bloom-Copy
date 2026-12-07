import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Music2, Phone } from 'lucide-react';
import type { SiteSettings } from '@/lib/settings';
import { Logo } from '@/components/ui/Logo';

const shopLinks = [
  { href: '/shop', label: 'All Gifts' },
  { href: '/shop?category=balloon-bouquets', label: 'Balloon Bouquets' },
  { href: '/shop?category=premium-gift-boxes', label: 'Premium Gift Boxes' },
  { href: '/shop?category=birthday-gifts', label: 'Birthday Gifts' },
  { href: '/shop?category=surprise-gifts', label: 'Surprise Gifts' },
  { href: '/shop?category=personalized-gifts', label: 'Personalized Gifts' },
  { href: '/shop?category=flower-gift-combos', label: 'Flower & Gift Combos' },
];

const helpLinks = [
  { href: '/shop?category=cute-accessories', label: 'Cute Accessories' },
  { href: '/shop?category=special-occasion-gifts', label: 'Special Occasion Gifts' },
  { href: '/account/orders', label: 'Track an Order' },
  { href: '/about', label: 'Our Story' },
  { href: '/contact', label: 'Contact Studio' },
  { href: '/account/login', label: 'Customer Sign In' },
];

const WHATSAPP_URL =
  'https://wa.me/94711308487?text=Hello%21%20I%27m%20interested%20in%20your%20gift%20collection.%20Could%20you%20please%20share%20more%20details%3F';

export function SiteFooter({
  settings,
  footerLogoUrl,
}: {
  settings: SiteSettings;
  footerLogoUrl?: string;
  seasonal?: boolean;
}) {
  const resolvedLogo = footerLogoUrl !== undefined ? footerLogoUrl : settings.logoUrl;
  return (
    <footer className="relative overflow-hidden bg-chocolate text-cream">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-rose/10 blur-3xl" />

      <div className="container-site relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_0.85fr_1.15fr]">
        <div>
          <Logo brandName={settings.brandName} tagline={settings.tagline} logoUrl={resolvedLogo} size="lg" tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/70">
            Luxury gift hampers, sculptural balloon bouquets, floral pairings, and personalised surprises — crafted by hand in Colombo and delivered across Sri Lanka.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {[
              { href: settings.instagram, label: 'Instagram', icon: Instagram },
              { href: settings.facebook, label: 'Facebook', icon: Facebook },
              { href: settings.tiktok, label: 'TikTok', icon: Music2 },
            ]
              .filter((social) => social.href)
              .map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-cream/70 transition hover:border-gold/70 hover:text-gold-soft"
                >
                  <social.icon className="h-4 w-4" strokeWidth={1.5} />
                </a>
              ))}
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-soft">Collections</h3>
          <ul className="mt-4 space-y-2.5">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-cream/70 transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-soft">Explore &amp; Care</h3>
          <ul className="mt-4 space-y-2.5">
            {helpLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-cream/70 transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/admin/login" className="text-sm text-cream/40 transition hover:text-gold-soft">
                Studio Admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-soft">Gifting Concierge</h3>
          <ul className="mt-4 space-y-3 text-sm text-cream/70">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
              <a href={`tel:${settings.contactPhone}`} className="transition hover:text-cream">
                {settings.contactPhone}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
              <a href={`mailto:${settings.email}`} className="transition hover:text-cream">
                {settings.email}
              </a>
            </li>
          </ul>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp +94 71 130 8487
          </a>
          <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-cream/50">
            Complimentary delivery on orders over Rs {Math.round(settings.freeDeliveryThreshold / 100).toLocaleString('en-LK')} within selected areas.
          </p>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-cream/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p className="flex items-center gap-2">
            Crafted in Colombo, Sri Lanka <span className="text-gold/70">✦</span> Prices in {settings.currency}
          </p>
        </div>
      </div>
    </footer>
  );
}
