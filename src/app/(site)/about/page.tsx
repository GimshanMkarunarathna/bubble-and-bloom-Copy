import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, HeartHandshake, Leaf, PenLine, Sparkles } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata = { title: 'Our story' };

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div>
      <section className="relative overflow-hidden bg-ink text-cream">
        <div className="absolute inset-0 opacity-45">
          <Image src="/images/hero-gazebo.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
        <div className="container-site relative py-20 sm:py-28">
          <p className="eyebrow mb-5 !text-gold-soft before:!text-gold">Our story</p>
          <h1 className="display max-w-3xl text-[clamp(2.8rem,6.5vw,5.5rem)] text-white">
            A studio built on the idea that <em className="italic text-gold-soft">details matter.</em>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-[1.9] text-cream/70">
            Bubble &amp; Bloom is a Colombo gifting studio creating floral arrangements, balloon installations and
            keepsake boxes for the moments that deserve more than something ordinary.
          </p>
        </div>
      </section>

      <section className="container-site py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-blush">
              <Image src="/images/story-bouquet.jpg" alt="Bouquet making at Bubble & Bloom" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
          </Reveal>
          <div className="max-w-lg self-center">
            <p className="eyebrow mb-5">How it began</p>
            <h2 className="display text-[clamp(2.2rem,4.2vw,3.5rem)]">
              From a small table,
              <br />
              <em className="italic text-rose-ink">a whole world of giving.</em>
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-[1.9] text-muted">
              <p>
                What began as a quiet hobby — wrapping gifts for friends at a small table in Colombo — grew into a
                studio trusted for weddings, corporate moments and the everyday gestures that hold relationships
                together.
              </p>
              <p>
                We still work the same way: by hand, in small batches, with a palette that feels calm rather than
                loud. Every ribbon, card and stem is chosen with the person in mind.
              </p>
              <p>
                We believe luxury is not about excess. It is about attention — the weight of the paper, the scent of
                the candle, the note written in ink rather than type.
              </p>
            </div>
            <Link href="/shop" className="link-underline mt-8 inline-block">
              Explore the studio collection
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-site">
          <SectionHeading eyebrow="What we believe" title="A quieter kind of luxury" align="center" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: HeartHandshake, title: 'Made personal', copy: 'No two gifts leave the studio identical. Personalisation is part of the process, not an add-on.' },
              { icon: Leaf, title: 'Considered materials', copy: 'We choose materials for how they feel, age and last — not simply how they photograph.' },
              { icon: PenLine, title: 'Hand-finished', copy: 'Ribbons tied, notes written and boxes packed by our small studio team.' },
              { icon: Sparkles, title: 'Quietly joyful', copy: 'We design for delight, but never at the expense of taste.' },
            ].map((value, index) => (
              <Reveal key={value.title} delay={index * 70} className="border border-line bg-cream/40 p-6">
                <value.icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
                <h3 className="mt-4 font-serif text-xl">{value.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">{value.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-site py-16 sm:py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { src: '/images/wedding-table.jpg', alt: 'A wedding tablescape in soft neutral tones', label: 'Weddings' },
            { src: '/images/black-gifts.jpg', alt: 'Noir and gold corporate gift boxes', label: 'Corporate' },
            { src: '/images/balloons.jpg', alt: 'A pastel balloon installation', label: 'Celebrations' },
          ].map((image) => (
            <div key={image.src} className="group relative aspect-[4/5] overflow-hidden bg-blush">
              <Image src={image.src} alt={image.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-[900ms] group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
              <p className="absolute bottom-5 left-5 font-serif text-2xl text-white">{image.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-site pb-20">
        <div className="flex flex-col items-center border border-line bg-blush/40 px-6 py-14 text-center">
          <p className="eyebrow mb-4">Visit the studio</p>
          <h2 className="display max-w-2xl text-[clamp(2rem,4vw,3.2rem)]">Come and see what we are making.</h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
            Private appointments are available Monday to Saturday at our Colombo studio. Tell us what you are
            planning and we will set aside some time.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn btn-primary">Book an appointment</Link>
            <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noreferrer" className="btn btn-ghost">WhatsApp us</a>
          </div>
        </div>
      </section>
    </div>
  );
}
