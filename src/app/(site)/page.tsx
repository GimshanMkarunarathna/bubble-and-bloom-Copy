import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Gift,
  Heart,
  Instagram,
  PackageCheck,
  PenLine,
  Quote,
  Sparkles,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { getPublishedWebsiteImages } from '@/lib/website-images';
import { formatLKR } from '@/lib/money';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/ui/ProductCard';
import { Reveal } from '@/components/ui/Reveal';
import { NewsletterForm } from '@/components/site/NewsletterForm';
import { HeroSlider } from '@/components/site/HeroSlider';

export const dynamic = 'force-dynamic';

const WHY_CHOOSE_US = [
  {
    icon: Truck,
    title: 'Island-Wide Delivery',
    copy: 'Careful, punctual hand-delivery across Colombo and major Sri Lankan cities.',
  },
  {
    icon: PenLine,
    title: 'Personalised Touches',
    copy: 'Custom names, gold-foil monograms, and handwritten wax-sealed notes.',
  },
  {
    icon: PackageCheck,
    title: 'Luxury Presentation',
    copy: 'Every gift box and balloon cloud leaves our studio wrapped in satin ribbons.',
  },
  {
    icon: Sparkles,
    title: 'Handcrafted Daily',
    copy: 'Fresh florals, helium bouquets, and artisan treats styled in small batches.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'The Blush Balloon Cloud and birthday hamper arrived right on time and looked straight out of a magazine. My sister was speechless from the moment she opened the door.',
    name: 'Shalini R.',
    occasion: 'Birthday Surprise, Colombo 07',
    initials: 'SR',
  },
  {
    quote:
      'Their personalised monogram gift box felt so thoughtful and refined. From the velvet ribbon to the handwritten card inside, every detail screamed luxury.',
    name: 'Kavindi M.',
    occasion: 'Personalised Gift Box, Kandy',
    initials: 'KM',
  },
  {
    quote:
      'Ordered a flower & gift combo for my mum’s celebration. Fresh pink roses paired with scented candles and macarons — easily the best gifting studio in Sri Lanka.',
    name: 'Rohan & Dilani',
    occasion: 'Flower & Gift Combo, Galle',
    initials: 'RD',
  },
];

const GALLERY_POSTS = [
  {
    src: '/images/studio/hero-gift-balloon.jpg',
    alt: 'Blush balloon bouquet and ribbon-tied gift boxes in morning light',
    label: 'Signature Styling',
    href: '/shop?category=special-occasion-gifts',
  },
  {
    src: '/images/studio/balloon-bouquets.jpg',
    alt: 'Floating blush, pearl, and gold confetti balloon bouquet',
    label: 'Balloon Bouquets',
    href: '/shop?category=balloon-bouquets',
  },
  {
    src: '/images/studio/premium-gift-boxes.jpg',
    alt: 'Open luxury gift hamper with soy candle, chocolates, and dried florals',
    label: 'Luxury Gift Boxes',
    href: '/shop?category=premium-gift-boxes',
  },
  {
    src: '/images/studio/flower-gift-combos.jpg',
    alt: 'Fresh pink rose hatbox beside a ribboned gift box',
    label: 'Flower & Gift Combos',
    href: '/shop?category=flower-gift-combos',
  },
  {
    src: '/images/studio/personalized-gifts.jpg',
    alt: 'Monogrammed gold-foil box with velvet ribbon and wax seal',
    label: 'Personalized Keepsakes',
    href: '/shop?category=personalized-gifts',
  },
  {
    src: '/images/studio/surprise-gifting.jpg',
    alt: 'Birthday surprise boxes surrounded by pastel macarons and blooms',
    label: 'Birthday Surprises',
    href: '/shop?category=birthday-gifts',
  },
];

export default async function HomePage() {
  const [settings, websiteImages, categories, allProducts] = await Promise.all([
    getSettings(),
    getPublishedWebsiteImages(),
    prisma.category.findMany({
      where: { isActive: true, products: { some: { isActive: true } } },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      include: {
        images: { orderBy: { sortOrder: 'asc' }, take: 2 },
        options: { orderBy: { sortOrder: 'asc' } },
        category: true,
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    }),
  ]);

  const heroSlideImages = [
    websiteImages['home.heroSlide1'],
    websiteImages['home.heroSlide2'],
    websiteImages['home.heroSlide3'],
    websiteImages['home.heroSlide4'],
    websiteImages['home.heroSlide5'],
  ];
  const balloonSpotlight = websiteImages['home.balloonSpotlight'];
  const personalizedShowcase = websiteImages['home.personalizedShowcase'];
  const promoBanner = websiteImages['promotions.homeBanner'];
  const testimonialAvatars = [
    websiteImages['home.testimonialAvatar1'],
    websiteImages['home.testimonialAvatar2'],
    websiteImages['home.testimonialAvatar3'],
  ];
  const galleryPosts = GALLERY_POSTS.map((post, idx) => {
    const slot = websiteImages[`gallery.post${idx + 1}`];
    return {
      ...post,
      src: slot ? slot.url : post.src,
      alt: slot?.alt || post.alt,
    };
  }).filter((post) => Boolean(post.src));

  const bestSellers = allProducts.filter((p) => p.isFeatured).slice(0, 8);
  const balloonProducts = allProducts
    .filter((p) => p.category?.slug === 'balloon-bouquets')
    .slice(0, 4);
  const birthdayProducts = allProducts
    .filter((p) => p.category?.slug === 'birthday-gifts' || p.category?.slug === 'surprise-gifts')
    .slice(0, 4);
  const personalizedProducts = allProducts
    .filter((p) => p.category?.slug === 'personalized-gifts' || p.category?.slug === 'flower-gift-combos')
    .slice(0, 3);

  const heroFeature =
    allProducts.find((p) => p.slug === 'golden-hour-gift-set') ||
    bestSellers[0] || {
      name: 'Golden Hour Celebration Set',
      price: 1450000,
      slug: 'golden-hour-gift-set',
    };

  return (
    <>
      {/* 2. Large Full-Width Automatic Hero Slider */}
      <HeroSlider
        featuredGift={{
          name: heroFeature.name,
          price: heroFeature.price,
          slug: heroFeature.slug,
        }}
        slideImages={heroSlideImages}
      />

      {/* 3. Featured Gift Collections (8 Categories) */}
      <section id="collections" className="container-site py-20 sm:py-24">
        <SectionHeading
          eyebrow="Curated Categories"
          title="Explore Our Gift Collections"
          description="Eight thoughtful worlds of gifting — from floating helium balloon bouquets to velvet-ribbon gift hampers and cute keepsakes."
          action={
            <Link href="/shop" className="link-underline">
              Browse all gifts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Reveal key={category.id} delay={(index % 4) * 60}>
              <Link
                href={`/shop?category=${category.slug}`}
                className="group relative block overflow-hidden rounded-2xl border border-line bg-blush shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-lift"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  {category.image && (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.07]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate/90 via-chocolate/25 to-transparent" />
                  <div className="glass-soft absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-xl font-medium leading-tight text-white sm:text-2xl">
                          {category.name}
                        </h3>
                        <p className="mt-1 hidden text-xs text-cream/80 sm:line-clamp-1 sm:block">
                          {category.description}
                        </p>
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/45 bg-white/15 text-white backdrop-blur-md transition duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-chocolate">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4. Best-Selling Products */}
      <section className="border-y border-line/70 bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Most Requested"
            title="Best-Selling Gifts"
            description="Loved across Sri Lanka for birthdays, milestones, and spontaneous doorstep surprises."
            action={
              <Link href="/shop?sort=featured" className="link-underline">
                View all best-sellers <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} priority={index < 4} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Balloon Collection */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#fff8f0_0%,#faece3_100%)] py-20 sm:py-24">
        <div className="container-site">
          <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
            <Reveal>
              <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/60 p-3 shadow-lift">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blush">
                  {balloonSpotlight?.url && (
                    <Image
                      src={balloonSpotlight.url}
                      alt={balloonSpotlight.alt || 'Sculptural pastel balloon bouquet with confetti bobo orb'}
                      fill
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate/55 via-transparent to-transparent" />
                  <div className="glass-panel absolute bottom-4 left-4 right-4 rounded-2xl p-4 sm:p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-ink">
                      Helium &amp; Confetti Studio
                    </p>
                    <p className="mt-1 font-serif text-2xl text-ink">
                      Floating Balloon Bouquets
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <div>
              <SectionHeading
                eyebrow="Signature Air & Wonder"
                title="The Balloon Collection"
                description="Helium-filled confetti bobos, metallic champagne orbs, and pastel clusters weighted cleanly for immediate doorstep display."
                action={
                  <Link href="/shop?category=balloon-bouquets" className="btn btn-primary btn-sm">
                    Shop Balloons <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {balloonProducts.slice(0, 3).map((product, index) => (
                  <Reveal key={product.id} delay={index * 70}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Birthday Gift Collection */}
      <section className="border-t border-line bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Birthday & Surprise Edit"
            title="Birthday Gift Collection"
            description="Make their year unforgettable with curated birthday bundles, festive boxes, and show-stopping surprise deliveries."
            action={
              <Link href="/shop?category=birthday-gifts" className="btn btn-ghost btn-sm">
                Explore Birthday Gifts <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {birthdayProducts.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Personalized Gift Collection */}
      <section className="relative overflow-hidden border-t border-line bg-blush/45 py-20 sm:py-24">
        <div className="container-site">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <SectionHeading
                eyebrow="Bespoke Keepsakes"
                title="Personalized Gift Collection"
                description="Names in brushed gold foil, custom monogrammed boxes, and wax-sealed notes tailored exclusively for the person you love."
              />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { icon: PenLine, title: 'Custom Name Foil', copy: 'Initials or names styled cleanly on the lid and ribbon tag.' },
                  { icon: Heart, title: 'Handwritten Notes', copy: 'Wax-sealed stationery inscribed by hand in our studio.' },
                ].map((item) => (
                  <div key={item.title} className="glass-panel rounded-2xl p-5">
                    <item.icon className="h-5 w-5 text-rose-ink" />
                    <h3 className="mt-3 font-serif text-xl text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.copy}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link href="/shop?category=personalized-gifts" className="btn btn-primary">
                  Shop Personalized Gifts <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <Reveal>
              <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/70 p-3 shadow-lift">
                <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-blush">
                  {personalizedShowcase?.url && (
                    <Image
                      src={personalizedShowcase.url}
                      alt={personalizedShowcase.alt || 'Monogrammed keepsake gift box with velvet ribbon and wax-sealed letter'}
                      fill
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover"
                    />
                  )}
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {personalizedProducts.map((product, index) => (
              <Reveal key={product.id} delay={index * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Why Choose Us Section */}
      <section className="border-t border-line bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="The Bubble & Bloom Standard"
            title="Why Choose Our Studio"
            description="Thoughtful craftsmanship from ribbon selection to doorstep arrival."
            align="center"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-cream/65 p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-soft">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-rose-ink">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-5 font-serif text-2xl text-ink">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{item.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Special Offers / Promotional Banner */}
      <section className="container-site py-10 sm:py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-chocolate text-cream shadow-lift">
          <div className="absolute inset-0 opacity-40">
            {promoBanner?.url && (
              <Image
                src={promoBanner.url}
                alt={promoBanner.alt || 'Curated Bubble & Bloom luxury gift hamper'}
                fill
                sizes="100vw"
                className="object-cover"
              />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-chocolate via-chocolate/90 to-chocolate/45" />

          <div className="relative grid gap-8 px-7 py-14 sm:px-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-16 lg:py-20">
            <div className="max-w-xl">
              <p className="eyebrow mb-4 !text-gold-soft before:!text-gold">Limited Studio Offer</p>
              <h2 className="display text-[clamp(2.2rem,4.4vw,3.6rem)] text-white">
                Enjoy <em className="italic text-gold-soft">10% Off</em> Your First Gift Order
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/80">
                Apply promo code <strong className="font-semibold text-gold-soft">BLOOM10</strong> at checkout on orders over Rs 5,000, plus enjoy complimentary delivery over {formatLKR(settings.freeDeliveryThreshold)}.
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 lg:items-end">
              <div className="glass-dark flex items-center gap-3 rounded-2xl px-6 py-4">
                <Tag className="h-5 w-5 text-gold" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
                    Promo Code
                  </span>
                  <span className="font-serif text-2xl tracking-wider text-white">BLOOM10</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/shop" className="btn btn-gold">
                  Shop with Offer <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Customer Testimonials */}
      <section className="border-t border-line bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Kind Words"
            title="Notes From Happy Recipients"
            description="Real stories from birthdays, anniversaries, and surprise deliveries across Sri Lanka."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((entry, index) => (
              <Reveal key={entry.name} delay={index * 80}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-cream/55 p-7 transition duration-300 hover:border-gold/55 hover:shadow-soft">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-gold">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star key={star} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-6 w-6 text-gold/45" strokeWidth={1.3} />
                  </div>
                  <blockquote className="mt-5 flex-1 font-serif text-[22px] leading-[1.48] text-ink-soft">
                    “{entry.quote}”
                  </blockquote>
                  <div className="mt-6 flex items-center gap-3.5 border-t border-line pt-4">
                    {testimonialAvatars[index]?.url ? (
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-gold/60 bg-ivory">
                        <Image
                          src={testimonialAvatars[index].url}
                          alt={testimonialAvatars[index].alt || entry.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/60 bg-ivory font-serif text-sm font-medium text-gold-ink">
                        {entry.initials}
                      </span>
                    )}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">{entry.name}</p>
                      <p className="mt-0.5 text-xs text-muted">{entry.occasion}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Instagram / Social Media Gallery + Studio Newsletter */}
      <section className="border-t border-line bg-blush/40 py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="@bubbleandbloom.lk"
            title="Fresh From Our Gifting Studio"
            description="Daily unboxings, custom balloon clusters, and behind-the-scenes gift wrapping."
            action={
              <a
                href={settings.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                className="btn btn-glass btn-sm"
              >
                <Instagram className="h-4 w-4 text-rose-ink" /> Follow on Instagram
              </a>
            }
          />

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {galleryPosts.map((post, index) => (
              <Reveal key={`${post.label}-${index}`} delay={index * 50}>
                <Link
                  href={post.href}
                  className="group relative block aspect-square overflow-hidden rounded-2xl border border-white/80 bg-blush shadow-soft"
                >
                  <Image
                    src={post.src}
                    alt={post.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate/75 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                  <span className="absolute inset-x-3 bottom-3 translate-y-2 text-xs font-semibold text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    {post.label} →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="glass-panel mt-16 grid gap-8 rounded-3xl p-7 sm:p-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:p-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-rose-ink">
                <Gift className="h-4 w-4 text-gold" /> Join the Bloom List
              </div>
              <h3 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
                New collections &amp; private offers.
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                Be first to see limited-edition gift boxes, seasonal balloon palettes, and studio exclusives.
              </p>
            </div>
            <div>
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
