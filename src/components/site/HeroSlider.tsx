'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw, Star } from 'lucide-react';
import { HeroCurtainReveal } from '@/components/site/HeroCurtainReveal';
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
    eyebrow: 'Scene I · Colombo Luxury Gifting Atelier',
    headline: 'Unforgettable Gifts, Styled with Joy.',
    subtitle:
      'Thoughtfully curated balloons, blooms and beautiful gifts that turn every moment into a memory.',
    primaryCta: { label: 'Shop Now', href: '/shop' },
    secondaryCta: { label: 'Explore Collections', href: '/#collections' },
  },
  {
    id: 'birthday-special',
    image: '/images/studio/surprise-gifting.jpg',
    alt: 'Curated birthday gift boxes surrounded by pastel macarons, ribbon, and blooms',
    eyebrow: 'Scene II · Birthday Celebration Edit',
    headline: 'Wrapped by hand, ribbon by ribbon.',
    subtitle:
      'Joyful birthday hampers pairing pastel helium balloons, artisan treats, scented soy candles, and wax-sealed notes.',
    primaryCta: { label: 'Shop Birthdays', href: '/shop?category=birthday-gifts' },
    secondaryCta: { label: 'Explore Collections', href: '/#collections' },
  },
  {
    id: 'surprise-love',
    image: '/images/studio/flower-gift-combos.jpg',
    alt: 'Cream rose hatbox paired with ribboned luxury surprise gift parcel',
    eyebrow: 'Scene III · Eternal Blooms & Hampers',
    headline: 'Gold accents that honour the moment.',
    subtitle:
      'Sculpted silk rose hatboxes paired with velvet-ribbon gift boxes crafted to spark instant delight at the doorstep.',
    primaryCta: { label: 'Shop Combos', href: '/shop?category=flower-gift-combos' },
    secondaryCta: { label: 'Surprise Gifts', href: '/shop?category=surprise-gifts' },
  },
  {
    id: 'beautiful-balloons',
    image: '/images/studio/balloon-bouquets.jpg',
    alt: 'Floating blush, pearl ivory, and champagne gold confetti balloon bouquet',
    eyebrow: 'Scene IV · Helium & Confetti Studio',
    headline: 'Made to celebrate with you.',
    subtitle:
      'Floating confetti bobos, brushed champagne metallic clusters, and custom vinyl calligraphy weighted for display.',
    primaryCta: { label: 'Shop Balloons', href: '/shop?category=balloon-bouquets' },
    secondaryCta: { label: 'Explore Collections', href: '/#collections' },
  },
  {
    id: 'made-personal',
    image: '/images/studio/personalized-gifts.jpg',
    alt: 'Monogrammed gold-foil keepsake box tied with velvet ribbon and wax seal',
    eyebrow: 'Scene V · Bespoke Keepsakes',
    headline: 'A keepsake from the very first fold.',
    subtitle:
      'Custom names in brushed gold foil, monogrammed keepsake boxes, and wax-sealed stationery tailored to one person alone.',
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
  const [showIntro, setShowIntro] = useState(true);
  const [introKey, setIntroKey] = useState(0);
  const [revealTick, setRevealTick] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const mappedSlides = SLIDES.map((slide, index) => {
    const override = slideImages?.[index];
    if (!override) return slide;
    return {
      ...slide,
      image: override.url,
      alt: override.alt || slide.alt,
    };
  });
  const populatedSlides = mappedSlides.filter((slide) => Boolean(slide.image));
  const slides = populatedSlides.length > 0 ? populatedSlides : [mappedSlides[0]];

  const slideCount = slides.length;
  const safeActive = active % slideCount;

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
    if (media.matches) setShowIntro(false);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) setShowIntro(false);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isPaused || reducedMotion || showIntro) return;
    const timer = window.setInterval(nextSlide, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, reducedMotion, showIntro, nextSlide]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setRevealTick((tick) => tick + 1);
  }, []);

  const replayIntro = useCallback(() => {
    if (reducedMotion) return;
    setActive(0);
    setIntroKey((key) => key + 1);
    setShowIntro(true);
  }, [reducedMotion]);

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
      className="relative w-full overflow-hidden bg-burgundy"
    >
      {/* Opening Balloons-to-Gift Luxury Intro */}
      <HeroCurtainReveal key={introKey} active={showIntro} onComplete={handleIntroComplete} />

      <div className="relative h-[580px] w-full sm:h-[660px] lg:h-[760px] xl:h-[810px]">
        {slides.map((slide, index) => {
          const isCurrent = index === safeActive;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={cn(
                'absolute inset-0 h-full w-full',
                !reducedMotion && 'transition-opacity duration-1000 ease-out',
                isCurrent ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
              )}
            >
              {slide.image ? (
                <div
                  key={`${slide.id}-${isCurrent ? 'on' : 'off'}-${revealTick}`}
                  className={cn(
                    'relative h-full w-full',
                    isCurrent && !reducedMotion && 'animate-ken-burns',
                  )}
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={index === 0}
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </div>
              ) : (
                <div className="atelier-intro-stage h-full w-full" />
              )}

              {/* Video-inspired luminous bottom vignette: keeps top photography airy while anchoring text */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(53,34,31,0.18)_0%,rgba(53,34,31,0.12)_42%,rgba(53,34,31,0.82)_84%,rgba(42,18,16,0.94)_100%)]" />
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(53,34,31,0.72)_0%,rgba(91,23,37,0.34)_48%,transparent_88%)]" />
              {/* Subtle architectural gold inner frame on desktop */}
              <div className="pointer-events-none absolute inset-4 hidden rounded-2xl border border-gold/25 sm:block lg:inset-6" />

              {/* Bottom-anchored editorial typography & CTAs matching video framing */}
              <div className="container-site relative flex h-full items-end pb-16 pt-12 sm:pb-20 lg:pb-24">
                <div className="max-w-2xl">
                  <div
                    className={cn(
                      'inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-soft',
                      !reducedMotion && 'transition-all duration-700 ease-out',
                      isCurrent ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'h-px bg-gold transition-all duration-700',
                        isCurrent ? 'w-10' : 'w-0',
                      )}
                    />
                    <span>{slide.eyebrow}</span>
                  </div>

                  {/* Masked Editorial Headline Rise */}
                  <div className="mt-4 overflow-hidden">
                    {isCurrent ? (
                      <h1
                        key={`${slide.id}-h1-${revealTick}`}
                        className={cn(
                          'display text-[clamp(2.45rem,5.4vw,4.75rem)] leading-[1.03] text-cream [text-shadow:0_6px_28px_rgba(24,10,8,0.55)]',
                          !reducedMotion && 'animate-mask-rise',
                        )}
                      >
                        {slide.headline}
                      </h1>
                    ) : (
                      <h2 className="display text-[clamp(2.45rem,5.4vw,4.75rem)] leading-[1.03] text-cream opacity-0">
                        {slide.headline}
                      </h2>
                    )}
                  </div>

                  <p
                    className={cn(
                      'mt-4 max-w-xl text-[14.5px] leading-[1.75] text-cream/90 sm:text-[17px]',
                      !reducedMotion && 'transition-all delay-150 duration-700 ease-out',
                      isCurrent ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0',
                    )}
                  >
                    {slide.subtitle}
                  </p>

                  <div
                    className={cn(
                      'mt-7 flex flex-wrap items-center gap-3.5',
                      !reducedMotion && 'transition-all delay-200 duration-700 ease-out',
                      isCurrent ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0',
                    )}
                  >
                    <Link
                      href={slide.primaryCta.href}
                      tabIndex={isCurrent ? 0 : -1}
                      className="sheen-hover inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-gold px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-chocolate shadow-gold transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream"
                    >
                      {slide.primaryCta.label} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={slide.secondaryCta.href}
                      tabIndex={isCurrent ? 0 : -1}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full border border-cream/55 bg-chocolate/35 px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-cream backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-burgundy/80"
                    >
                      {slide.secondaryCta.label}
                    </Link>
                  </div>

                  <div
                    className={cn(
                      'mt-6 hidden items-center gap-3.5 text-xs text-cream/85 sm:flex',
                      !reducedMotion && 'transition-all delay-300 duration-700',
                      isCurrent ? 'opacity-100' : 'opacity-0',
                    )}
                  >
                    <div className="flex items-center gap-1 text-gold">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star key={star} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span>4.9/5 · Hand-delivered across Colombo &amp; Sri Lanka</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Floating signature gift card */}
        {featuredGift && (
          <div className="pointer-events-auto animate-float absolute bottom-24 right-10 z-20 hidden w-[300px] rounded-2xl border border-gold/40 bg-chocolate/75 p-5 text-cream shadow-burgundy backdrop-blur-xl xl:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              Studio Signature
            </p>
            <p className="mt-1.5 font-serif text-xl font-medium leading-snug text-cream">
              {featuredGift.name}
            </p>
            <div className="mt-3.5 flex items-center justify-between border-t border-white/15 pt-3">
              <span className="text-sm font-semibold tabular-nums text-gold-soft">
                {formatLKR(featuredGift.price)}
              </span>
              <Link
                href={`/product/${featuredGift.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition hover:text-gold"
              >
                Shop Set <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Desktop Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-5 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-chocolate/40 text-cream shadow-glass backdrop-blur-md transition hover:scale-105 hover:border-gold hover:bg-burgundy/80 md:inline-flex xl:left-10"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-5 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-chocolate/40 text-cream shadow-glass backdrop-blur-md transition hover:scale-105 hover:border-gold hover:bg-burgundy/80 md:inline-flex xl:right-10"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Video-style Scene Progress Track (bottom-right desktop, centered mobile) */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/25 bg-chocolate/65 px-3.5 py-2 shadow-glass backdrop-blur-xl sm:bottom-8 lg:left-auto lg:right-10 lg:translate-x-0">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-cream/85 transition hover:bg-white/15 hover:text-cream md:hidden"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="hidden text-[10px] font-semibold tabular-nums tracking-[0.2em] text-gold-soft lg:inline">
            {String(safeActive + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
          </span>

          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {slides.map((slide, index) => {
              const isCurrent = index === safeActive;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to slide ${index + 1}: ${slide.headline}`}
                  onClick={() => goTo(index)}
                  className={cn(
                    'relative h-2 overflow-hidden rounded-full transition-all duration-300',
                    isCurrent ? 'w-10 bg-white/30' : 'w-2 bg-white/45 hover:bg-white/80',
                  )}
                >
                  {isCurrent && (
                    <span
                      key={`${safeActive}-${isPaused || showIntro ? 'paused' : 'run'}`}
                      style={
                        !reducedMotion && !isPaused && !showIntro
                          ? { animation: `slide-progress ${AUTO_SLIDE_MS}ms linear forwards` }
                          : undefined
                      }
                      className="absolute inset-0 origin-left bg-gold"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {!reducedMotion && (
            <button
              type="button"
              onClick={replayIntro}
              aria-label="Replay balloon to gift intro"
              title="Replay reveal"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-gold-soft/85 transition hover:bg-white/15 hover:text-gold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-cream/85 transition hover:bg-white/15 hover:text-cream md:hidden"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
