import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Gift,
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
import { AtelierMarqueeBand } from '@/components/site/AtelierMarqueeBand';
import { CollectionMoodsStrip } from '@/components/site/CollectionMoodsStrip';
import { FannedGiftDeck } from '@/components/site/FannedGiftDeck';
import { InteractiveStudioShowcase } from '@/components/site/InteractiveStudioShowcase';
import { AtelierRailCarousel } from '@/components/site/AtelierRailCarousel';
import { BespokeStudioPreview } from '@/components/site/BespokeStudioPreview';

export const dynamic = 'force-dynamic';

const STUDIO_STANDARDS = [
  {
    icon: Truck,
    title: 'Island-Wide Hand Delivery',
    copy: 'Careful, scheduled doorstep delivery across Colombo and major Sri Lankan cities.',
  },
  {
    icon: PenLine,
    title: 'Personalised Monograms',
    copy: 'Custom vinyl calligraphy, gold-foil names, and handwritten wax-sealed notes.',
  },
  {
    icon: PackageCheck,
    title: 'Couture Ribbon Finish',
    copy: 'Every hamper and balloon cloud leaves our table tied in satin and velvet ribbons.',
  },
  {
    icon: Sparkles,
    title: 'Styled in Small Batches',
    copy: 'Sculptural balloons, lasting blooms, and artisan confections assembled to order.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'The Blush Balloon Cloud and birthday hamper arrived right on time and looked straight out of an editorial studio. My sister was speechless from the moment she opened the door.',
    name: 'Shalini R.',
    occasion: 'Birthday Surprise · Colombo 07',
    initials: 'SR',
  },
  {
    quote:
      'Their personalised monogram box felt so thoughtful and refined. From the velvet ribbon to the wax-sealed card inside, every detail whispered luxury.',
    name: 'Kavindi M.',
    occasion: 'Personalised Gift Box · Kandy',
    initials: 'KM',
  },
  {
    quote:
      'Ordered a floral & gift box combo for my mother’s milestone birthday. Lasting silk blooms paired with scented candles and macarons — unmatched presentation in Sri Lanka.',
    name: 'Rohan & Dilani',
    occasion: 'Flower & Gift Combo · Galle',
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
    alt: 'Pink rose hatbox beside a ribboned gift box',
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
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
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
  const balloonProducts = allProducts.filter((p) => p.category?.slug === 'balloon-bouquets').slice(0, 3);
  const luxuryAndFlowerProducts = allProducts
    .filter((p) => p.category?.slug === 'premium-gift-boxes' || p.category?.slug === 'flower-gift-combos')
    .slice(0, 4);
  const birthdayProducts = allProducts
    .filter((p) => p.category?.slug === 'birthday-gifts' || p.category?.slug === 'surprise-gifts')
    .slice(0, 4);
  const personalizedProducts = allProducts
    .filter((p) => p.category?.slug === 'personalized-gifts' || p.category?.slug === 'special-occasion-gifts')
    .slice(0, 4);

  const heroFeature =
    allProducts.find((p) => p.slug === 'golden-hour-gift-set') ||
    bestSellers[0] || {
      name: 'Golden Hour Celebration Set',
      price: 1450000,
      slug: 'golden-hour-gift-set',
    };

  return (
    <>
      {/* 1. Full-Bleed Cinematic Luxury Hero */}
      <HeroSlider
        featuredGift={{
          name: heroFeature.name,
          price: heroFeature.price,
          slug: heroFeature.slug,
        }}
        slideImages={heroSlideImages}
      />

      <AtelierMarqueeBand />

      {/* 2. Eight Moods — Arched Editorial Collections */}
      <CollectionMoodsStrip categories={categories} />

      {/* 3. Signature Fanned Collector Deck */}
      <FannedGiftDeck products={bestSellers.length >= 5 ? bestSellers : allProducts} />

      {/* 4. Every Gift on the Rail — Interactive Best Sellers & Collection Browser */}
      <AtelierRailCarousel products={allProducts} />

      {/* 5. Interactive "Style the Gift" Spotlight Previewer */}
      <InteractiveStudioShowcase products={bestSellers.length > 0 ? bestSellers : allProducts} />

      {/* 6. Signature Balloon Bouquets Studio */}
      <section className="relative overflow-hidden bg-cream py-20 sm:py-24">
        <div className="container-site">
          <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
            <Reveal variant="zoom">
              <div className="relative overflow-hidden rounded-3xl border border-gold/40 bg-paper p-3 shadow-lift">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate/65 via-transparent to-transparent" />
                  <div className="glass-panel absolute bottom-4 left-4 right-4 rounded-2xl p-4 sm:p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine">
                      Helium &amp; Confetti Atelier
                    </p>
                    <p className="mt-1 font-serif text-2xl text-ink">
                      Signature Balloon Bouquets
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <div>
              <SectionHeading
                eyebrow="Weightless Wonder"
                title={
                  <>
                    The Balloon <em className="italic text-wine">Collection</em>
                  </>
                }
                description="Helium-filled confetti bobos, metallic champagne orbs, and pastel clusters weighted cleanly for immediate doorstep celebration."
                action={
                  <Link href="/shop?category=balloon-bouquets" className="btn btn-primary btn-sm">
                    Shop Balloons <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {balloonProducts.map((product, index) => (
                  <Reveal key={product.id} delay={index * 70}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Luxury Gift Boxes & Artificial Flower Bouquets */}
      <section className="border-y border-line bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Luxury Boxes & Eternal Blooms"
            title={
              <>
                Gift Boxes &amp; <em className="italic text-wine">Silk Rose Bouquets</em>
              </>
            }
            description="Velvet-lined keepsake hampers paired with handcrafted artificial floral arrangements that keep their bloom long after the celebration."
            action={
              <div className="flex flex-wrap gap-2.5">
                <Link href="/shop?category=premium-gift-boxes" className="btn btn-ghost btn-sm">
                  Gift Boxes
                </Link>
                <Link href="/shop?category=flower-gift-combos" className="btn btn-primary btn-sm">
                  Flower Combos <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            }
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {luxuryAndFlowerProducts.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Birthday Surprises & Special Occasions */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Birthdays & Milestones"
            title="Birthday Surprises"
            description="Make their year unforgettable with curated birthday hampers, pastel ribbons, and punctual doorstep deliveries."
            action={
              <Link href="/shop?category=birthday-gifts" className="link-underline">
                Explore Birthday Edit <ArrowRight className="h-3.5 w-3.5" />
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

      {/* 8. Bespoke Personalisation & Interactive Wrap Preview */}
      <section className="border-y border-line bg-blush/45 py-20 sm:py-24">
        <div className="container-site">
          <BespokeStudioPreview
            showcaseUrl={personalizedShowcase?.url}
            showcaseAlt={personalizedShowcase?.alt}
          />
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {personalizedProducts.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Behind the Studio & The Art of Gifting (Editorial Storytelling) */}
      <section className="bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="The Art of Gifting"
            title={
              <>
                Behind the Studio. <em className="italic text-wine">Crafted for Memory.</em>
              </>
            }
            description="Every ribbon fold, gold-foil monogram, and handwritten note is composed at our Colombo atelier before it ever reaches a doorstep."
            align="center"
            action={
              <Link href="/about" className="link-underline">
                Read Our Story <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STUDIO_STANDARDS.map((item, index) => (
              <Reveal key={item.title} delay={index * 65}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-cream/70 p-7 transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-soft">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-burgundy">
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

      {/* 10. Deep Burgundy Signature Offer Banner */}
      <section className="container-site py-10 sm:py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-burgundy text-cream shadow-burgundy">
          <div className="absolute inset-0 opacity-35">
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
          <div className="absolute inset-0 bg-gradient-to-r from-burgundy via-burgundy/90 to-chocolate/55" />

          <div className="relative grid gap-8 px-7 py-14 sm:px-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-16 lg:py-20">
            <div className="max-w-xl">
              <p className="eyebrow mb-4 !text-gold-soft">Limited Studio Privilege</p>
              <h2 className="display text-[clamp(2.2rem,4.4vw,3.6rem)] text-cream">
                Enjoy <em className="italic text-gold">10% Off</em> Your First Gift Order
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/85">
                Apply promo code <strong className="font-semibold text-gold-soft">BLOOM10</strong> at checkout on orders over Rs 5,000, plus complimentary delivery over {formatLKR(settings.freeDeliveryThreshold)}.
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 lg:items-end">
              <div className="glass-dark flex items-center gap-3.5 rounded-2xl px-6 py-4">
                <Tag className="h-5 w-5 text-gold" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
                    Promo Code
                  </span>
                  <span className="font-serif text-2xl tracking-wider text-cream">BLOOM10</span>
                </div>
              </div>
              <Link href="/shop" className="btn btn-gold">
                Shop the Edit <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Customer Reviews */}
      <section className="border-t border-line bg-paper py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Customer Reviews"
            title="Notes From Happy Recipients"
            description="Real stories from birthdays, anniversaries, and doorstep surprises delivered across Sri Lanka."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((entry, index) => (
              <Reveal key={entry.name} delay={index * 75}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-cream/60 p-7 transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-soft">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-gold">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star key={star} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-6 w-6 text-gold/55" strokeWidth={1.3} />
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
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/60 bg-blush font-serif text-sm font-medium text-burgundy">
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

      {/* 12. Instagram Gallery & Bloom List Newsletter */}
      <section className="border-t border-line bg-blush/45 py-20 sm:py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="@bubbleandbloom.lk"
            title="Fresh From Our Gifting Studio"
            description="Daily unboxings, sculptural balloon clusters, and behind-the-scenes gift wrapping."
            action={
              <a
                href={settings.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                className="btn btn-glass btn-sm"
              >
                <Instagram className="h-4 w-4 text-wine" /> Follow on Instagram
              </a>
            }
          />

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {galleryPosts.map((post, index) => (
              <Reveal key={`${post.label}-${index}`} delay={index * 45}>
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
                  <div className="absolute inset-0 bg-gradient-to-t from-burgundy/80 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                  <span className="absolute inset-x-3 bottom-3 translate-y-2 text-xs font-semibold text-cream opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    {post.label} →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="glass-panel mt-16 grid gap-8 rounded-3xl border border-gold/30 p-7 sm:p-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:p-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-wine">
                <Gift className="h-4 w-4 text-gold-ink" /> Join the Bloom List
              </div>
              <h3 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
                New collections &amp; private studio invitations.
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                Be first to discover limited-edition hampers, seasonal balloon palettes, and private subscriber privileges.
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
