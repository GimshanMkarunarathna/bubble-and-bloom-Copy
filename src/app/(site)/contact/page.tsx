import Image from 'next/image';
import Link from 'next/link';
import { Clock3, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { getPublishedWebsiteImages } from '@/lib/website-images';
import { ContactForm } from '@/components/site/ContactForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const [settings, websiteImages] = await Promise.all([getSettings(), getPublishedWebsiteImages()]);
  const studioImage = websiteImages['contact.studioImage'];

  return (
    <div className="container-site py-12 sm:py-16">
      <div className="max-w-2xl">
        <p className="eyebrow mb-4">The studio</p>
        <h1 className="display text-[clamp(2.7rem,5.6vw,4.6rem)]">Let&apos;s talk about the moment.</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          For bespoke gifting, corporate orders or a question about an existing order, our studio is here. We
          usually reply within one working day.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div className="space-y-6">
          {studioImage?.url && (
            <div className="relative aspect-[3/2] overflow-hidden border border-line bg-blush">
              <Image
                src={studioImage.url}
                alt={studioImage.alt || 'Bubble & Bloom Colombo gifting studio'}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="border border-line bg-paper p-6">
            <h2 className="text-[10px] font-medium uppercase tracking-label text-gold-ink">Studio details</h2>
            <ul className="mt-4 space-y-4 text-[13px] leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{settings.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`tel:${settings.contactPhone}`} className="hover:text-rose-ink">{settings.contactPhone}</a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${settings.email}`} className="hover:text-rose-ink">{settings.email}</a>
              </li>
              <li className="flex gap-3">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>Monday–Saturday<br />9:00am – 6:00pm</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent("Hello! I'm interested in your gift collection. Could you please share more details?")}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  <Instagram className="h-3.5 w-3.5" /> Instagram
                </a>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-burgundy p-6 text-cream shadow-burgundy">
            <p className="text-[10px] uppercase tracking-[0.2em] text-gold-soft">Bespoke &amp; group gifting</p>
            <h2 className="mt-3 font-serif text-2xl text-cream">Planning a larger celebration?</h2>
            <p className="mt-2 text-sm leading-relaxed text-cream/80">
              We craft custom birthday surprise setups, balloon bouquets, and branded corporate gift hampers. Share your brief and we will send a tailored proposal.
            </p>
            <a href={`mailto:${settings.email}?subject=Custom%20gifting%20enquiry`} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
              Email our team <ArrowIcon />
            </a>
          </div>

          <div className="rounded-2xl border border-line bg-cream p-5">
            <p className="text-[11px] font-semibold uppercase tracking-label text-muted">Existing order?</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Track your order with the secure link sent at checkout, or{' '}
              <Link href="/account/orders" className="text-rose-ink underline underline-offset-4">sign in to your account</Link>.
            </p>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}

function ArrowIcon() {
  return <span aria-hidden>→</span>;
}
