import Image from 'next/image';
import Link from 'next/link';
import { HeartHandshake, Leaf, PenLine, Sparkles } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { getPublishedWebsiteImages } from '@/lib/website-images';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Our story' };

const WHATSAPP_URL =
  'https://wa.me/94711308487?text=Hello%21%20I%27m%20interested%20in%20your%20gift%20collection.%20Could%20you%20please%20share%20more%20details%3F';

export default async function AboutPage() {
  const [, websiteImages] = await Promise.all([getSettings(), getPublishedWebsiteImages()]);
  const heroBg = websiteImages['about.heroBackground'];
  const storyPortrait = websiteImages['about.storyPortrait'];
  const showcaseCards = [
    { slot: websiteImages['about.showcase1'], label: 'Luxury Gift Boxes' },
    { slot: websiteImages['about.showcase2'], label: 'Personalized Keepsakes' },
    { slot: websiteImages['about.showcase3'], label: 'Balloon Bouquets' },
  ].filter((card) => Boolean(card.slot?.url));

  return (
    <div>
      <section className="relative overflow-hidden bg-burgundy text-cream">
        <div className="absolute inset-0 opacity-40">
          {heroBg?.url && (
            <Image src={heroBg.url} alt={heroBg.alt || ''} fill priority sizes="100vw" className="object-cover" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-burgundy via-burgundy/85 to-chocolate/40" />
        <div className="container-site relative py-20 sm:py-28">
          <p className="eyebrow mb-5 !text-gold-soft">Our story</p>
          <h1 className="display max-w-3xl text-[clamp(2.8rem,6.5vw,5.2rem)] text-cream">
            A gifting studio built on the joy of <em className="italic text-gold">thoughtful surprises.</em>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-[1.85] text-cream/85">
            Bubble &amp; Bloom is Colombo’s modern gift and balloon studio crafting luxury gift boxes, floating balloon bouquets, and personalised keepsakes for birthdays and life’s happiest moments.
          </p>
        </div>
      </section>

      <section className="container-site py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-gold/35 bg-blush p-2 shadow-lift">
              <div className="relative h-full w-full overflow-hidden rounded-2xl">
                {storyPortrait?.url && (
                  <Image
                    src={storyPortrait.url}
                    alt={storyPortrait.alt || 'Hand-arranged rose hatbox and gift box at Bubble & Bloom'}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                )}
              </div>
            </div>
          </Reveal>
          <div className="max-w-lg self-center">
            <p className="eyebrow mb-5">Behind the Studio</p>
            <h2 className="display text-[clamp(2.2rem,4.2vw,3.5rem)] text-ink">
              From a small table,
              <br />
              <em className="italic text-wine">a whole world of giving.</em>
            </h2>
            <div className="mt-6 space-y-4 text-base leading-[1.85] text-muted">
              <p>
                What began as a quiet passion — wrapping birthday boxes and hand-tying ribbons at a studio table in Colombo — grew into a trusted destination for joyful celebrations across Sri Lanka.
              </p>
              <p>
                We work by hand in small batches, pairing floating confetti balloons with artisan sweets, scented soy candles, eternal blooms, and custom gold-foil monograms.
              </p>
              <p>
                Every unboxing should feel unmistakable — crisp tissue, soft satin ribbon, and a handwritten message sealed with care.
              </p>
            </div>
            <Link href="/shop" className="link-underline mt-8 inline-flex">
              Explore the gift collection
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-site">
          <SectionHeading eyebrow="The Art of Gifting" title="Crafted to Delight" align="center" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: HeartHandshake, title: 'Made personal', copy: 'Custom initials, colour palettes, and handwritten cards make every gift one-of-a-kind.' },
              { icon: Leaf, title: 'Curated quality', copy: 'From long-lasting helium balloons to artisan truffles and soy candles, every detail is selected with care.' },
              { icon: PenLine, title: 'Hand-finished', copy: 'Ribbons tied, wax seals pressed, and boxes styled by our Colombo studio team.' },
              { icon: Sparkles, title: 'Effortless gifting', copy: 'Seamless online ordering and punctual doorstep delivery island-wide.' },
            ].map((value, index) => (
              <Reveal key={value.title} delay={index * 70} className="rounded-2xl border border-line bg-cream/65 p-6">
                <value.icon className="h-5 w-5 text-burgundy" strokeWidth={1.6} />
                <h3 className="mt-4 font-serif text-2xl text-ink">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{value.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-site py-16 sm:py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {showcaseCards.map((card, index) => (
            <div key={`${card.label}-${index}`} className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-blush shadow-soft">
              <Image
                src={card.slot.url}
                alt={card.slot.alt || card.label}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition duration-[900ms] group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy/80 via-chocolate/15 to-transparent" />
              <p className="absolute bottom-5 left-5 font-serif text-2xl text-cream">{card.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-site pb-20">
        <div className="glass-panel flex flex-col items-center rounded-3xl border border-gold/30 px-6 py-14 text-center">
          <p className="eyebrow mb-4">Bespoke Studio</p>
          <h2 className="display max-w-2xl text-[clamp(2rem,4vw,3.2rem)] text-ink">Planning a birthday or custom surprise?</h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
            Tell us your recipient’s favourite colours, treats, or occasion and we will assemble a custom gift box or balloon bouquet tailored to them.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn btn-primary">Send an enquiry</Link>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
