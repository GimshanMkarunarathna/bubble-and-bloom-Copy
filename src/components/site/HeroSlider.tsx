'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Star } from 'lucide-react';
import { formatLKR } from '@/lib/money';
import { cn } from '@/lib/utils';

type HeroSlide = {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
};

const SLIDES: HeroSlide[] = [
  {
    id: 'joyful-gifting',
    image: '/images/studio/hero-gift-balloon.jpg',
    alt: 'Sculptural pastel balloon bouquet paired with ribbon-wrapped luxury gift boxes and peonies',
    eyebrow: 'Colombo’s Luxury Gift & Balloon Studio',
    headline: 'Unforgettable Gifts, Styled with Joy.',
    subtitle:
      'Floating balloon bouquets, velvet-ribbon gift hampers, personalised keepsakes, and fresh rose combos delivered across Sri Lanka.',
    primaryCta: { label: 'Shop Now', href: '/shop' },
    secondaryCta: { label: 'Explore Collection', href: '/#collections' },
  },
  {
    id: 'birthday-special',
    image: '/images/studio/surprise-gifting.jpg',
    alt: 'Curated birthday gift boxes surrounded by pastel macarons, ribbon, and blooms',
    eyebrow: 'Birthday Celebration Edit',
    headline: 'Make Every Birthday Extra Special.',
    subtitle:
      'Joyful birthday bundles pairing pastel balloons, artisan treats, scented candles, and handwritten notes.',
    primaryCta: { label: 'Shop Birthday Gifts', href: '/shop?category=birthday-gifts' },
    secondaryCta: { label: 'Explore Collection', href: '/#collections' },
  },
  {
    id: 'surprise-love',
    image: '/images/studio/flower-gift-combos.jpg',
    alt: 'Cream rose hatbox paired with ribboned luxury surprise gift parcel',
    eyebrow: 'Curated Doorstep Surprises',
    headline: 'Surprise Someone You Love.',
    subtitle:
      'Hand-arranged pink rose hatboxes paired with luxury gift hampers crafted to spark genuine delight.',
    primaryCta: { label: 'Shop Surprise Gifts', href: '/shop?category=surprise-gifts' },
    secondaryCta: { label: 'Flower & Gift Combos', href: '/shop?category=flower-gift-combos' },
  },
  {
    id: 'beautiful-balloons',
    image: '/images/studio/balloon-bouquets.jpg',
    alt: 'Floating blush, pearl ivory, and champagne gold confetti balloon bouquet',
    eyebrow: 'Helium & Confetti Studio',
    headline: 'Beautiful Balloons. Beautiful Moments.',
    subtitle:
      'Sculptural confetti bobos, metallic champagne clusters, and custom vinyl messages weighted for instant display.',
    primaryCta: { label: 'Shop Balloon Bouquets', href: '/shop?category=balloon-bouquets' },
    secondaryCta: { label: 'Explore Collection', href: '/#collections' },
  },
  {
    id: 'made-personal',
    image: '/images/studio/personalized-gifts.jpg',
    alt: 'Monogrammed gold-foil keepsake box tied with velvet ribbon and wax seal',
    eyebrow: 'Bespoke Keepsakes',
    headline: 'Thoughtful Gifts, Made Personal.',
    subtitle:
      'Custom names in brushed gold foil, monogrammed keepsake boxes, and wax-sealed notes tailored to one person alone.',
    primaryCta: { label: 'Shop Personalized', href: '/shop?category=personalized-gifts' },
    secondaryCta: { label: 'Luxury Gift Boxes', href: '/shop?category=premium-gift-boxes' },
  },
];

const AUTO_SLIDE_MS = 4800;

export function HeroSlider({
  featuredGift,
  slideImages,
}: {
  featuredGift?: { name: string; price: number; slug: string };
  slideImages?: { url: string; alt: string }[];
}) {
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slides = SLIDES.map((slide, index) => {
    const override = slideImages?.[index];
    if (!override) return slide;
    return {
      ...slide,
      image: override.url,
      alt: override.alt || slide.alt,
    };
  });

  const slideCount = slides.length;

  const goTo = useCallback(
    (index: number) => {
      setActive(((index % slideCount) + slideCount) % slideCount);
    },
    [slideCount],
  );

  const nextSlide = useCallback(() => {
    setActive((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setActive((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isPaused || reducedMotion) return;
    const timer = window.setInterval(nextSlide, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, reducedMotion, nextSlide]);

  function handleTouchStart(event: React.TouchEvent) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured gifting collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-chocolate"
    >
      {/* Fixed-height edge-to-edge stage to avoid layout shift across slides */}
      <div className="relative h-[580px] w-full sm:h-[650px] lg:h-[740px] xl:h-[780px]">
        {slides.map((slide, index) => {
          const isCurrent = index === active;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={cn(
                'absolute inset-0 h-full w-full',
                !reducedMotion && 'transition-all duration-1000 ease-out',
                isCurrent ? 'z-10 scale-100 opacity-100' : 'pointer-events-none z-0 scale-[1.04] opacity-0',
              )}
            >
              {slide.image && (
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              )}
              {/* Editorial dark gradient scrim for crisp WCAG readability on every slide */}
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(32,14,8,0.88)_0%,rgba(32,14,8,0.68)_46%,rgba(32,14,8,0.28)_100%)]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#200e08]/75 via-transparent to-[#200e08]/25" />

              <div className="container-site relative flex h-full items-center pb-16 pt-8 sm:pb-20 lg:pb-16">
                <div className="max-w-2xl">
                  <div
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft backdrop-blur-md',
                      !reducedMotion && 'transition-all duration-700',
                      isCurrent ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                    )}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-gold" />
                    <span>{slide.eyebrow}</span>
                  </div>

                  {isCurrent ? (
                    <h1
                      className={cn(
                        'display mt-5 text-[clamp(2.6rem,5.8vw,4.95rem)] leading-[1.04] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.35)]',
                        !reducedMotion && 'transition-all delay-75 duration-700',
                        'translate-y-0 opacity-100',
                      )}
                    >
                      {slide.headline}
                    </h1>
                  ) : (
                    <h2
                      className={cn(
                        'display mt-5 text-[clamp(2.6rem,5.8vw,4.95rem)] leading-[1.04] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.35)]',
                        !reducedMotion && 'transition-all delay-75 duration-700',
                        'translate-y-4 opacity-0',
                      )}
                    >
                      {slide.headline}
                    </h2>
                  )}

                  <p
                    className={cn(
                      'mt-5 max-w-xl text-[15px] leading-[1.8] text-cream/90 sm:text-lg',
                      !reducedMotion && 'transition-all delay-150 duration-700',
                      isCurrent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                    )}
                  >
                    {slide.subtitle}
                  </p>

                  <div
                    className={cn(
                      'mt-8 flex flex-wrap items-center gap-3.5',
                      !reducedMotion && 'transition-all delay-200 duration-700',
                      isCurrent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                    )}
                  >
                    <Link
                      href={slide.primaryCta.href}
                      tabIndex={isCurrent ? 0 : -1}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gold px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-chocolate shadow-gold transition-all duration-300 hover:-translate-y-0.5 hover:bg-ivory"
                    >
                      {slide.primaryCta.label} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={slide.secondaryCta.href}
                      tabIndex={isCurrent ? 0 : -1}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-white/50 bg-white/15 px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-ink"
                    >
                      {slide.secondaryCta.label}
                    </Link>
                  </div>

                  <div className="mt-8 hidden items-center gap-4 text-xs text-cream/85 sm:flex">
                    <div className="flex items-center gap-1 text-gold">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star key={star} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span>4.9/5 · 2,400+ birthday, balloon &amp; surprise deliveries across Sri Lanka</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Optional floating glass featured highlight on desktop */}
        {featuredGift && (
          <div className="pointer-events-auto absolute bottom-8 right-10 z-20 hidden w-[300px] rounded-2xl border border-white/25 bg-[#2a120a]/65 p-5 text-white shadow-glass backdrop-blur-xl xl:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
              Studio Signature
            </p>
            <p className="mt-1 font-serif text-xl font-medium leading-snug text-white">
              {featuredGift.name}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3">
              <span className="text-sm font-semibold tabular-nums text-gold-soft">
                {formatLKR(featuredGift.price)}
              </span>
              <Link
                href={`/product/${featuredGift.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:text-gold-soft"
              >
                Shop Set <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Desktop Previous / Next arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white shadow-glass backdrop-blur-md transition hover:scale-105 hover:border-gold hover:bg-black/45 md:inline-flex xl:left-7"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white shadow-glass backdrop-blur-md transition hover:scale-105 hover:border-gold hover:bg-black/45 md:inline-flex xl:right-7"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Bottom-center Liquid Glass Pagination & Mobile Controls */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/30 bg-[#241008]/55 px-3.5 py-2 shadow-glass backdrop-blur-xl sm:bottom-7">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white md:hidden"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {slides.map((slide, index) => {
              const isCurrent = index === active;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to slide ${index + 1}: ${slide.headline}`}
                  onClick={() => goTo(index)}
                  className={cn(
                    'h-2.5 rounded-full transition-all duration-300',
                    isCurrent ? 'w-8 bg-gold' : 'w-2.5 bg-white/45 hover:bg-white/80',
                  )}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white md:hidden"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
