import Link from 'next/link';
import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, Music2, Phone, Sparkles } from 'lucide-react';
import type { SiteSettings } from '@/lib/settings';
import { Logo } from '@/components/ui/Logo';

const shopLinks = [
  { href: '/shop', label: 'All gifts' },
  { href: '/shop?category=birthday-gifts', label: 'Birthday' },
  { href: '/shop?category=anniversary-gifts', label: 'Anniversary' },
  { href: '/shop?category=wedding-gifts', label: 'Wedding' },
  { href: '/shop?category=corporate-gifts', label: 'Corporate' },
  { href: '/shop?category=custom-gift-boxes', label: 'Custom boxes' },
];

const helpLinks = [
  { href: '/contact', label: 'Contact us' },
  { href: '/account/orders', label: 'Track an order' },
  { href: '/about', label: 'Our story' },
  { href: '/account/login', label: 'Sign in' },
];

export function SiteFooter({ settings, seasonal = false }: { settings: SiteSettings; seasonal?: boolean }) {
  return (
    <footer className="relative overflow-hidden bg-chocolate text-cream">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-rose/10 blur-3xl" />

      {seasonal && (
        <div className="relative border-b border-white/10">
          <div className="container-site flex flex-col items-center gap-2 py-4 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-gold-soft">
              <Sparkles className="h-3.5 w-3.5" /> {settings.seasonalGreeting}
            </p>
            <Link href="/#christmas" className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-label text-cream/70 transition hover:text-gold-soft">
              Shop the Christmas edit <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      <div className="container-site relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.1fr]">
        <div>
          <Logo brandName={settings.brandName} tagline={settings.tagline} logoUrl={settings.logoUrl} size="lg" tone="light" />
          <p className="mt-5 max-w-xs text-[13px] leading-[1.9] text-cream/65">
            Thoughtful gifts, floral artistry and celebratory details — designed in Colombo and delivered across Sri Lanka.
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-cream/60 transition hover:border-gold/60 hover:text-gold-soft"
                >
                  <social.icon className="h-4 w-4" strokeWidth={1.4} />
                </a>
              ))}
          </div>
        </div>

        <div>
          <h3 className="text-[9px] font-medium uppercase tracking-[0.22em] text-gold-soft">Shop</h3>
          <ul className="mt-4 space-y-2.5">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[13px] text-cream/65 transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[9px] font-medium uppercase tracking-[0.22em] text-gold-soft">Client care</h3>
          <ul className="mt-4 space-y-2.5">
            {helpLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[13px] text-cream/65 transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/admin/login" className="text-[13px] text-cream/35 transition hover:text-gold-soft">
                Studio admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[9px] font-medium uppercase tracking-[0.22em] text-gold-soft">The studio</h3>
          <ul className="mt-4 space-y-3 text-[13px] text-cream/65">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.4} />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.4} />
              <a href={`tel:${settings.contactPhone}`} className="transition hover:text-cream">{settings.contactPhone}</a>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.4} />
              <a href={`mailto:${settings.email}`} className="transition hover:text-cream">{settings.email}</a>
            </li>
          </ul>
          <p className="mt-5 border-t border-white/10 pt-4 text-[10px] leading-relaxed text-cream/45">
            Complimentary delivery on orders over Rs {Math.round(settings.freeDeliveryThreshold / 100).toLocaleString('en-LK')} within selected areas.
          </p>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-5 text-[10px] text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p className="flex items-center gap-2">
            Made with care in Colombo, Sri Lanka <span className="text-gold/60">✦</span> Prices in {settings.currency}
          </p>
        </div>
      </div>
    </footer>
  );
}
