import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Gift, PackageCheck, PenLine, Quote, Snowflake, Sparkles, Star, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings, isSeasonActive } from '@/lib/settings';
import { formatLKR } from '@/lib/money';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/ui/ProductCard';
import { Reveal } from '@/components/ui/Reveal';
import { BrandSeal } from '@/components/ui/Logo';
import { NewsletterForm } from '@/components/site/NewsletterForm';
import { FairyLights, GoldSparkles, HangingOrnaments, PineSprig, BowMark } from '@/components/seasonal/SeasonalDecor';

export const dynamic = 'force-dynamic';

const promises = [
  { icon: Truck, title: 'Island-wide delivery', copy: 'Hand-delivered across Sri Lanka, with care.' },
  { icon: PenLine, title: 'Made personal', copy: 'Names, notes and palettes, chosen by you.' },
  { icon: PackageCheck, title: 'Beautifully wrapped', copy: 'Every order finished in our signature style.' },
  { icon: Sparkles, title: 'Small-batch artistry', copy: 'Arranged by hand in our Colombo studio.' },
];

const testimonials = [
  {
    quote:
      'The balloon cloud arrived exactly as pictured and made the whole room gasp. Every detail felt considered, from the ribbon to the handwritten card.',
    name: 'Shalini R.',
    occasion: 'Birthday celebration, Colombo',
    initials: 'SR',
  },
  {
    quote:
      'We ordered 40 branded hampers for our team. The presentation was flawless and the team handled everything — we simply received the compliments.',
    name: 'Dinuka M.',
    occasion: 'Corporate gifting, Colombo 02',
    initials: 'DM',
  },
  {
    quote:
      'A quiet, beautiful gift for our anniversary. It felt far more personal than anything we could have found in a store.',
    name: 'Amara & Ravi',
    occasion: 'Anniversary, Kandy',
    initials: 'AR',
  },
];

const giftTypes = [
  {
    name: 'Gift Hampers',
    href: '/shop?q=hamper',
    image: '/images/black-gifts.jpg',
    caption: 'Curated boxes, beautifully packed',
  },
  {
    name: 'Balloon Decor',
    href: '/shop?category=balloon-arrangements',
    image: '/images/balloons.jpg',
    caption: 'Sculptural installations',
  },
  {
    name: 'Flower Bouquets',
    href: '/shop?q=bloom',
    image: '/images/story-bouquet.jpg',
    caption: 'Hand-tied & everlasting',
  },
  {
    name: 'Party Essentials',
    href: '/shop?category=birthday-gifts',
    image: '/images/hero-gazebo.jpg',
    caption: 'Details for the celebration',
  },
];

export default async function HomePage() {
  const [settings, categories, signatureProduct, featured, newArrivals] = await Promise.all([
    getSettings(),
    prisma.category.findMany({ where: { isActive: true, products: { some: { isActive: true } } }, orderBy: { sortOrder: 'asc' } }),
    prisma.product.findFirst({
      where: { slug: 'the-wedding-atelier-box', isActive: true },
      select: { name: true, price: true, slug: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: { images: { orderBy: { sortOrder: 'asc' }, take: 2 }, category: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
    prisma.product.findMany({
      where: { isActive: true, isNewArrival: true },
      include: { images: { orderBy: { sortOrder: 'asc' }, take: 2 }, category: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
  ]);

  const seasonal = isSeasonActive(settings);
  const signature = signatureProduct || featured[0] || {
    name: 'The Wedding Atelier Box',
    price: 2450000,
    slug: 'the-wedding-atelier-box',
  };
  const seasonalPicks = [...featured, ...newArrivals].slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line/70 bg-[linear-gradient(180deg,#fff8f0_0%,#fdf2e7_52%,#f9ebdd_100%)]">
        <FairyLights />
        <GoldSparkles className="opacity-70" />
        <HangingOrnaments />
        <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-pink/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />

        <div className="container-site relative grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[0.94fr_1.06fr] lg:gap-16 lg:pb-24 lg:pt-20">
          <div className="relative z-10 max-w-xl">
            <p className="eyebrow mb-5">
              {seasonal ? settings.seasonalGreeting : 'The art of thoughtful gifting'}
            </p>
            <h1 className="display text-[clamp(3.1rem,7.2vw,6.1rem)] text-ink">
              {seasonal ? (
                <>
                  Christmas,
                  <br />
                  <em className="font-light italic text-rose-ink">beautifully wrapped.</em>
                </>
              ) : (
                <>
                  Gifts that
                  <br />
                  <em className="font-light italic text-rose-ink">linger.</em>
                </>
              )}
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-[1.85] text-muted sm:text-base">
              {seasonal
                ? 'Sculptural balloons, seasonal blooms and keepsake boxes — wrapped by hand in our Colombo studio and delivered across Sri Lanka.'
                : 'Sculptural balloons, seasonal blooms and keepsake boxes — thoughtfully curated for life’s most beautiful moments.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={seasonal ? '/#christmas' : '/shop'} className="btn btn-primary">
                {seasonal ? 'Shop the Christmas edit' : 'Explore the collection'} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href={seasonal ? '/shop' : '/shop?category=custom-gift-boxes'} className="btn btn-ghost">
                {seasonal ? 'Explore all gifts' : 'Build a gift box'}
              </Link>
            </div>

            {seasonal && (
              <div className="mt-6 inline-flex items-center gap-2.5 border border-gold/35 bg-paper/70 px-4 py-2.5 text-[10px] uppercase tracking-label text-ink-soft backdrop-blur">
                <Snowflake className="h-3.5 w-3.5 text-gold" strokeWidth={1.4} />
                Complimentary gift wrapping · Order by 18 December
              </div>
            )}

            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-2.5">
                {['hero-gazebo', 'pink-gift', 'story-bouquet'].map((name) => (
                  <span key={name} className="relative h-9 w-9 overflow-hidden rounded-full ring-2 ring-cream">
                    <Image src={`/images/${name}.jpg`} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-gold">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <p className="mt-1 text-[10px] uppercase tracking-label text-muted">Loved across Sri Lanka · 2,400+ gifts delivered</p>
              </div>
            </div>
          </div>

          <Reveal className="relative mx-auto w-full max-w-[540px] pb-10 sm:pb-12">
            <div className="pointer-events-none absolute -inset-8 hidden rounded-t-[320px] border border-gold/10 sm:block" />
            <div className="absolute -inset-3 rounded-t-[280px] border border-gold/20" />
            <div className="relative rounded-t-[270px] border border-gold/40 bg-paper/60 p-2.5 shadow-soft">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[258px] bg-blush">
                <Image
                  src="/images/hero-gazebo.jpg"
                  alt="An elegant celebration styled with soft blooms by Bubble & Bloom"
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 48vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-chocolate/55 via-transparent to-transparent" />
                <div className="absolute inset-3 rounded-t-[244px] border border-white/20" />
                <div className="absolute inset-x-0 bottom-0 block p-6 sm:hidden xl:block">
                  <p className="text-[8px] uppercase tracking-[0.26em] text-gold-soft">
                    {seasonal ? 'The Christmas studio' : 'The studio at golden hour'}
                  </p>
                  <p className="mt-1 font-serif text-xl text-white">Made to be remembered</p>
                </div>
              </div>
            </div>

            <div className="absolute -left-4 top-10 z-20 hidden animate-float flex-col items-center sm:flex lg:-left-12">
              <BrandSeal size="lg" className="h-[104px] w-[104px] shadow-soft" />
              <span className="mt-2 whitespace-nowrap border border-gold/35 bg-ivory/90 px-2.5 py-1 text-[6.5px] uppercase tracking-[0.24em] text-gold-ink backdrop-blur">
                Est. 2019 · Colombo
              </span>
            </div>

            <div className="absolute -right-2 top-6 z-20 hidden w-[120px] rotate-[2.5deg] border border-gold/30 bg-ivory p-1.5 shadow-soft lg:block">
              <div className="relative aspect-square overflow-hidden bg-blush">
                <Image
                  src="/images/pink-gift.jpg"
                  alt="A hand-wrapped Bubble & Bloom gift"
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </div>
              <p className="pb-1 pt-2 text-center text-[6.5px] uppercase tracking-[0.22em] text-gold-ink">
                Hand-wrapped
              </p>
            </div>

            <div className="mt-4 border border-line bg-paper/95 p-5 shadow-soft backdrop-blur sm:absolute sm:-bottom-2 sm:right-0 sm:mt-0 sm:w-[286px]">
              <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
              <p className="mt-3 text-[8px] font-medium uppercase tracking-[0.22em] text-gold-ink">The signature</p>
              <p className="mt-2 font-serif text-[26px] leading-tight">{signature.name}</p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <span className="font-serif text-[17px]">{formatLKR(signature.price)}</span>
                <Link href={`/product/${signature.slug}`} className="text-[9px] font-medium uppercase tracking-label text-rose-ink hover:text-ink">
                  Discover →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Promises */}
      <section className="border-b border-line bg-paper">
        <div className="container-site grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
          {promises.map((promise, index) => (
            <div
              key={promise.title}
              className={`flex items-start gap-3 px-1 py-6 sm:px-5 lg:py-7 ${index > 1 ? 'border-t border-line lg:border-t-0' : ''}`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush/70">
                <promise.icon className="h-[17px] w-[17px] text-gold-ink" strokeWidth={1.3} />
              </span>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-label text-ink">{promise.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{promise.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seasonal edit */}
      {seasonal && (
        <section id="christmas" className="relative overflow-hidden bg-chocolate py-20 text-cream sm:py-24">
          <PineSprig className="pointer-events-none absolute -left-8 -top-4 h-56 w-72 text-gold/25 sm:h-72 sm:w-96" />
          <PineSprig className="pointer-events-none absolute -bottom-8 -right-8 h-56 w-72 rotate-180 text-gold/20 sm:h-72 sm:w-96" />
          <GoldSparkles />
          <div className="container-site relative grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
            <div className="max-w-md">
              <BowMark className="mb-5 h-9 w-14 text-gold-soft/85" />
              <p className="eyebrow mb-4 !text-gold-soft before:!text-gold">The Christmas edit</p>
              <h2 className="display text-[clamp(2.4rem,4.6vw,3.9rem)] text-white">
                Wrapped in gold,
                <br />
                <em className="italic text-gold-soft">tied with a bow.</em>
              </h2>
              <p className="mt-5 text-sm leading-[1.9] text-cream/70">
                A small, considered collection for the season — blush ribbons, champagne details and gifts that feel
                personal long after the tree comes down.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/shop?sort=featured" className="btn btn-gold">
                  Shop the edit <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/contact" className="btn border-cream/35 text-cream hover:border-cream hover:bg-cream hover:text-chocolate">
                  Ask the studio
                </Link>
              </div>
              <p className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-label text-gold-soft/80">
                <Sparkles className="h-3 w-3" /> Order by 18 December for Christmas delivery
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {seasonalPicks.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="group block border border-gold/25 bg-ivory p-2.5 text-ink transition duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-gold"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-blush">
                    {product.images[0] && (
                      <Image
                        src={product.images[0].url}
                        alt={product.images[0].alt || product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 20vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                    <span className="absolute left-2 top-2 bg-chocolate/85 px-2 py-1 text-[7px] uppercase tracking-label text-gold-soft">
                      Christmas pick
                    </span>
                  </div>
                  <p className="mt-3 text-[7.5px] uppercase tracking-[0.2em] text-gold-ink">{product.category.name}</p>
                  <h3 className="mt-1 font-serif text-[19px] leading-tight">{product.name}</h3>
                  <div className="mt-2 flex items-center justify-between border-t border-line/70 pt-2">
                    <span className="text-[12px]">{formatLKR(product.price)}</span>
                    <ArrowRight className="h-3 w-3 text-gold-ink transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gift types */}
      <section className="container-site py-20 sm:py-24">
        <SectionHeading
          eyebrow="Shop by gift"
          title="Beautiful gifts, thoughtfully categorised"
          description="Start with the gesture — a hamper, a balloon moment, a bouquet or the finishing details for the celebration."
          action={
            <Link href="/shop" className="link-underline">
              View all collections
            </Link>
          }
        />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {giftTypes.map((type, index) => (
            <Reveal key={type.name} delay={index * 70}>
              <Link href={type.href} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden border border-line bg-blush">
                  <Image
                    src={type.image}
                    alt={type.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-[1100ms] ease-out group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate/90 via-chocolate/30 to-transparent" />
                  <div className="absolute inset-3 border border-white/15 transition duration-500 group-hover:border-gold/50" />
                  <span className="absolute left-3 top-3 border border-white/25 bg-chocolate/40 px-2 py-1 text-[7px] uppercase tracking-label text-gold-soft backdrop-blur-sm">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-[7px] uppercase tracking-[0.24em] text-gold-soft [text-shadow:0_1px_3px_rgba(0,0,0,.8),0_0_14px_rgba(0,0,0,.5)]">{type.caption}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <h3 className="font-serif text-[21px] leading-tight text-white [text-shadow:0_1px_12px_rgba(0,0,0,.4)] sm:text-[23px]">{type.name}</h3>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-chocolate">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 border-t border-line pt-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
            <p className="w-full text-[9px] uppercase tracking-label text-muted">Or shop by occasion</p>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="border border-line-strong bg-paper px-3.5 py-2 text-[9px] font-medium uppercase tracking-label text-ink-soft transition hover:border-gold hover:bg-blush/40 hover:text-rose-ink"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brand banner */}
      <section className="container-site pb-4 sm:pb-8">
        <Reveal>
          <Link href="/shop" className="group block overflow-hidden border border-gold/30 bg-ivory p-2 transition hover:border-gold/60 sm:p-3">
            <Image
              src="/brand/bubble-and-bloom-banner.png"
              alt="Bubble & Bloom — gift, celebrate, smile"
              width={2048}
              height={768}
              sizes="(max-width: 1280px) 100vw, 1216px"
              className="h-auto w-full transition duration-700 group-hover:scale-[1.01]"
            />
          </Link>
          <p className="mt-3 text-center text-[8px] uppercase tracking-[0.3em] text-gold-ink">Gift · Celebrate · Smile</p>
        </Reveal>
      </section>

      {/* Featured */}
      <section className="bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Studio favourites"
            title="The most-loved gifts"
            description="Our most requested pieces, arranged and finished by hand in our studio."
            action={
              <Link href="/shop?sort=featured" className="link-underline">
                Shop all favourites
              </Link>
            }
          />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {featured.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 80}>
                <ProductCard product={product} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_400px_at_10%_30%,rgba(249,235,221,.8),transparent_70%)]" />
        <div className="container-site relative grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative order-2 lg:order-1">
            <div className="absolute -inset-3 border border-gold/25" />
            <div className="relative aspect-[4/5] overflow-hidden bg-blush">
              <Image
                src="/images/story-bouquet.jpg"
                alt="A hand-tied bouquet in the Bubble & Bloom studio"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-3 border border-line bg-cream px-6 py-5 text-center shadow-soft sm:-right-6">
              <p className="font-serif text-[34px] leading-none text-rose-ink">2019</p>
              <p className="mt-2 text-[8px] uppercase tracking-[0.22em] text-muted">Est. in Colombo</p>
            </div>
            <div className="absolute -left-5 bottom-16 hidden flex-col items-center sm:flex">
              <BrandSeal size="lg" className="h-[96px] w-[96px] shadow-soft" />
              <span className="mt-2 border border-gold/35 bg-ivory/95 px-2 py-1 text-[6.5px] uppercase tracking-[0.24em] text-gold-ink">
                The studio seal
              </span>
            </div>
          </Reveal>
          <div className="order-1 max-w-lg lg:order-2">
            <p className="eyebrow mb-5">Our story</p>
            <h2 className="display text-[clamp(2.25rem,4.5vw,3.6rem)]">
              Beauty in the
              <br />
              <em className="italic text-rose-ink">unhurried details.</em>
            </h2>
            <p className="mt-6 text-[15px] leading-[1.9] text-muted">
              Bubble &amp; Bloom began with a simple belief: a gift should feel like it was made for one person alone.
              We design every box, bouquet and balloon arrangement with that in mind — layering texture, scent,
              colour and a handwritten note until it feels entirely yours.
            </p>
            <p className="mt-4 text-[15px] leading-[1.9] text-muted">
              Our studio works in small batches, with a quiet palette of blush, ivory and gold. The result is
              understated, deeply personal and always made to be remembered.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-5 border-t border-line pt-7">
              <div>
                <p className="font-serif text-3xl">2,400+</p>
                <p className="mt-1 text-[9px] uppercase tracking-label text-muted">Gifts delivered</p>
              </div>
              <div>
                <p className="font-serif text-3xl">98%</p>
                <p className="mt-1 text-[9px] uppercase tracking-label text-muted">Would gift again</p>
              </div>
            </div>
            <Link href="/about" className="link-underline mt-8 inline-block">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="border-y border-line bg-blush/45 py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Just arrived"
            title="New to the studio"
            action={
              <Link href="/shop?sort=new" className="link-underline">
                Shop new arrivals
              </Link>
            }
          />
          <div className="mt-9 grid gap-5 sm:grid-cols-3 lg:gap-6">
            {newArrivals.map((product, index) => (
              <Reveal key={product.id} delay={index * 80}>
                <Link href={`/product/${product.slug}`} className="group block border border-line bg-paper transition duration-500 hover:border-gold/60 hover:shadow-soft">
                  <div className="relative aspect-[4/5] overflow-hidden bg-blush">
                    {product.images[0] && (
                      <Image
                        src={product.images[0].url}
                        alt={product.images[0].alt || product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition duration-[1100ms] ease-out group-hover:scale-[1.04]"
                      />
                    )}
                    {product.images[1] && (
                      <Image
                        src={product.images[1].url}
                        alt={product.images[1].alt || product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover opacity-0 transition duration-[900ms] group-hover:scale-[1.03] group-hover:opacity-100"
                      />
                    )}
                    <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 text-[8px] font-medium uppercase tracking-label text-chocolate">
                      Just arrived
                    </span>
                    <div className="pointer-events-none absolute inset-3 border border-white/0 transition duration-500 group-hover:border-white/30" />
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="text-[8px] font-medium uppercase tracking-[0.22em] text-gold-ink">{product.category.name}</p>
                    <h3 className="mt-1.5 font-serif text-[21px] leading-tight text-ink transition group-hover:text-rose-ink sm:text-[23px]">
                      {product.name}
                    </h3>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-[13px] font-medium">{formatLKR(product.price)}</span>
                      <span className="inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-label text-rose-ink">
                        Discover <ArrowRight className="h-3 w-3 transition duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate */}
      <section className="container-site pb-20 sm:pb-24">
        <div className="relative overflow-hidden bg-chocolate text-cream">
          <PineSprig className="pointer-events-none absolute -right-10 -top-6 h-56 w-72 text-gold/20" />
          <div className="absolute inset-0 opacity-40">
            <Image src="/images/banquet.jpg" alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-chocolate via-chocolate/90 to-chocolate/40" />
          <div className="relative grid gap-8 px-6 py-14 sm:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:px-14 lg:py-20">
            <div className="max-w-xl">
              <p className="eyebrow mb-4 !text-gold-soft before:!text-gold">Corporate gifting</p>
              <h2 className="display text-[clamp(2rem,4vw,3.4rem)] text-white">
                Gifting that carries <em className="italic text-gold-soft">your name.</em>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-[1.9] text-cream/70">
                Considered hampers, branded keepsakes and seasonal client gifts — produced in small batches and
                delivered with the precision your brand deserves.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-start">
              <Link href="/shop?category=corporate-gifts" className="btn btn-gold">
                Explore corporate gifts
              </Link>
              <Link href="/contact" className="btn border-cream/40 text-cream hover:bg-cream hover:text-chocolate">
                Speak to our team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-line bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Kind words" title="Notes from our clients" align="center" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.map((entry, index) => (
              <Reveal key={entry.name} delay={index * 80} className="flex h-full flex-col border border-line bg-cream/50 p-7 transition hover:border-gold/50 hover:shadow-soft">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-gold">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="h-3 w-3 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-gold/40" strokeWidth={1.2} />
                </div>
                <blockquote className="mt-5 flex-1 font-serif text-[22px] leading-[1.45] text-ink-soft">
                  “{entry.quote}”
                </blockquote>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/50 bg-ivory font-serif text-[11px] tracking-[0.08em] text-gold-ink">
                    {entry.initials}
                  </span>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-label">{entry.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{entry.occasion}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="relative overflow-hidden border-y border-line bg-blush/45 py-16 sm:py-20">
        <GoldSparkles className="opacity-50" />
        <div className="container-site relative grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow mb-4">The bloom list</p>
            <h2 className="display text-[clamp(2rem,4vw,3.2rem)]">
              A little beauty,
              <br />
              <em className="italic text-rose-ink">now and then.</em>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-[1.9] text-muted">
              New collections, seasonal edits and quiet studio notes. We write rarely, and only when there is
              something worth sharing.
            </p>
          </div>
          <div className="lg:pl-10">
            <NewsletterForm />
          </div>
        </div>
      </section>

      {/* Contact / appointment */}
      <section className="container-site py-20 sm:py-24">
        <div className="grid gap-10 border border-line bg-paper p-7 sm:p-10 lg:grid-cols-[1fr_1fr] lg:p-14">
          <div>
            <p className="eyebrow mb-4">A little note</p>
            <h2 className="display text-[clamp(2rem,4vw,3.2rem)]">Let&apos;s make something beautiful.</h2>
            <p className="mt-4 max-w-md text-sm leading-[1.9] text-muted">
              Planning a wedding, a launch or a celebration that deserves something extraordinary? Tell us the
              details and our studio will be in touch.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-primary">
                Start a conversation
              </Link>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                WhatsApp the studio
              </a>
            </div>
          </div>
          <div className="bg-cream p-6 sm:p-8">
            <Gift className="h-6 w-6 text-gold" strokeWidth={1.2} />
            <h3 className="mt-4 font-serif text-2xl">Private gifting appointments</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Visit our Colombo studio for a quiet consultation over tea. We will style a palette and curate a
              selection around your moment.
            </p>
            <dl className="mt-5 space-y-3 border-t border-line pt-5 text-[12px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Studio</dt>
                <dd className="text-right">{settings.address}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Hours</dt>
                <dd className="text-right">Mon–Sat, 9am–6pm</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Appointments</dt>
                <dd className="text-right">
                  <a href={`mailto:${settings.email}`} className="underline decoration-gold underline-offset-4">
                    {settings.email}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
