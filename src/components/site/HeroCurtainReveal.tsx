'use client';

import { useEffect } from 'react';
import type { CSSProperties } from 'react';

type BalloonSpec = {
  id: string;
  gradientId: string;
  light: string;
  mid: string;
  deep: string;
  knot: string;
  sizeClass: string;
  delay: string;
  duration: string;
  bxStart: string;
  byStart: string;
  bxInflate: string;
  byInflate: string;
  bxPeak: string;
  byPeak: string;
  bxFloat: string;
  byFloat: string;
  rotA: string;
  rotB: string;
};

const BALLOONS: BalloonSpec[] = [
  {
    id: 'champagne-left',
    gradientId: 'bbBalloonGold',
    light: '#FBF1DA',
    mid: '#D6B477',
    deep: '#8F6A2D',
    knot: '#B8924C',
    sizeClass: 'h-32 w-24 sm:h-40 sm:w-32',
    delay: '0ms',
    duration: '1900ms',
    bxStart: 'clamp(-72px, -9vw, -36px)',
    byStart: '185px',
    bxInflate: 'clamp(-124px, -14vw, -60px)',
    byInflate: '82px',
    bxPeak: 'clamp(-168px, -17vw, -76px)',
    byPeak: '-46px',
    bxFloat: 'clamp(-146px, -15vw, -66px)',
    byFloat: '-62px',
    rotA: '-9deg',
    rotB: '5deg',
  },
  {
    id: 'blush-mid-left',
    gradientId: 'bbBalloonBlush',
    light: '#FFF7F5',
    mid: '#F3DFDC',
    deep: '#C6918B',
    knot: '#D5A7A1',
    sizeClass: 'h-36 w-28 sm:h-44 sm:w-36',
    delay: '70ms',
    duration: '1880ms',
    bxStart: 'clamp(-34px, -4vw, -16px)',
    byStart: '205px',
    bxInflate: 'clamp(-66px, -7.5vw, -32px)',
    byInflate: '70px',
    bxPeak: 'clamp(-82px, -8.5vw, -38px)',
    byPeak: '-72px',
    bxFloat: 'clamp(-68px, -7vw, -32px)',
    byFloat: '-84px',
    rotA: '-6deg',
    rotB: '4deg',
  },
  {
    id: 'burgundy-center',
    gradientId: 'bbBalloonBurgundy',
    light: '#B85468',
    mid: '#762536',
    deep: '#3D0E18',
    knot: '#5B1725',
    sizeClass: 'h-40 w-32 sm:h-48 sm:w-40',
    delay: '120ms',
    duration: '1860ms',
    bxStart: '0px',
    byStart: '215px',
    bxInflate: '6px',
    byInflate: '54px',
    bxPeak: '0px',
    byPeak: '-96px',
    bxFloat: '0px',
    byFloat: '-104px',
    rotA: '-3deg',
    rotB: '3deg',
  },
  {
    id: 'ivory-mid-right',
    gradientId: 'bbBalloonIvory',
    light: '#FFFFFF',
    mid: '#FFF9F1',
    deep: '#D8C2AE',
    knot: '#E2CEBC',
    sizeClass: 'h-36 w-28 sm:h-44 sm:w-36',
    delay: '170ms',
    duration: '1880ms',
    bxStart: 'clamp(16px, 4vw, 34px)',
    byStart: '200px',
    bxInflate: 'clamp(32px, 7.5vw, 66px)',
    byInflate: '66px',
    bxPeak: 'clamp(38px, 8.5vw, 84px)',
    byPeak: '-68px',
    bxFloat: 'clamp(32px, 7vw, 68px)',
    byFloat: '-80px',
    rotA: '6deg',
    rotB: '-4deg',
  },
  {
    id: 'rosegold-right',
    gradientId: 'bbBalloonRoseGold',
    light: '#FCE8DF',
    mid: '#C8927B',
    deep: '#7E4738',
    knot: '#A96E5B',
    sizeClass: 'h-32 w-24 sm:h-40 sm:w-32',
    delay: '220ms',
    duration: '1900ms',
    bxStart: 'clamp(36px, 9vw, 72px)',
    byStart: '185px',
    bxInflate: 'clamp(60px, 14vw, 124px)',
    byInflate: '84px',
    bxPeak: 'clamp(76px, 17vw, 168px)',
    byPeak: '-44px',
    bxFloat: 'clamp(66px, 15vw, 146px)',
    byFloat: '-60px',
    rotA: '9deg',
    rotB: '-5deg',
  },
];

const SPARK_PETALS = [
  { ang: '0deg', dist: '88px', delay: '1500ms' },
  { ang: '36deg', dist: '74px', delay: '1530ms' },
  { ang: '72deg', dist: '92px', delay: '1550ms' },
  { ang: '108deg', dist: '72px', delay: '1520ms' },
  { ang: '144deg', dist: '86px', delay: '1560ms' },
  { ang: '180deg', dist: '78px', delay: '1510ms' },
  { ang: '216deg', dist: '90px', delay: '1540ms' },
  { ang: '252deg', dist: '74px', delay: '1570ms' },
  { ang: '288deg', dist: '92px', delay: '1525ms' },
  { ang: '324deg', dist: '76px', delay: '1555ms' },
];

const INTRO_TOTAL_MS = 3450;

export function HeroCurtainReveal({
  active = true,
  onComplete,
}: {
  active?: boolean;
  onComplete?: () => void;
}) {
  useEffect(() => {
    if (!active) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      onComplete?.();
    }, INTRO_TOTAL_MS);

    return () => window.clearTimeout(timer);
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <div
      role="region"
      aria-label="Opening celebration animation"
      style={{ animation: `bb-stage-reveal-out ${INTRO_TOTAL_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards` }}
      className="atelier-intro-stage pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden"
    >
      {/* Subtle Architectural Champagne Border Frame */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-2xl border border-gold/25 sm:inset-6" />

      {/* Center Stage Anchor */}
      <div aria-hidden="true" className="relative flex h-[340px] w-[340px] items-center justify-center sm:h-[420px] sm:w-[440px]">
        {/* Convergence Golden Aura */}
        <div
          style={{ animation: 'bb-convergence-glow 1150ms 1420ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
          className="absolute h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(239,225,198,0.65)_0%,rgba(214,180,119,0.28)_45%,transparent_72%)] blur-xl"
        />

        {/* Radiating Champagne Gold Confetti Sparks when balloons merge */}
        {SPARK_PETALS.map((spark) => (
          <span
            key={spark.ang}
            style={
              {
                '--ang': spark.ang,
                '--dist': spark.dist,
                animation: `bb-spark-petal 780ms ${spark.delay} cubic-bezier(0.16, 1, 0.3, 1) both`,
              } as CSSProperties
            }
            className="absolute left-1/2 top-1/2 -ml-1 -mt-2.5 h-4 w-1.5 rounded-full bg-gradient-to-b from-ivory via-gold to-transparent"
          />
        ))}

        {/* ACT 1: 5 Luxury Silk Balloons Inflate & Float Upward, then Swirl to Center */}
        {BALLOONS.map((balloon) => (
          <div
            key={balloon.id}
            style={
              {
                '--bx-start': balloon.bxStart,
                '--by-start': balloon.byStart,
                '--bx-inflate': balloon.bxInflate,
                '--by-inflate': balloon.byInflate,
                '--bx-peak': balloon.bxPeak,
                '--by-peak': balloon.byPeak,
                '--bx-float': balloon.bxFloat,
                '--by-float': balloon.byFloat,
                '--b-rot-a': balloon.rotA,
                '--b-rot-b': balloon.rotB,
                animation: `bb-balloon-journey ${balloon.duration} ${balloon.delay} cubic-bezier(0.22, 1, 0.36, 1) both`,
              } as CSSProperties
            }
            className="absolute flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 110 185"
              className={`${balloon.sizeClass} drop-shadow-[0_18px_28px_rgba(24,8,10,0.45)]`}
            >
              <defs>
                <radialGradient id={balloon.gradientId} cx="34%" cy="28%" r="68%">
                  <stop offset="0%" stopColor={balloon.light} />
                  <stop offset="52%" stopColor={balloon.mid} />
                  <stop offset="100%" stopColor={balloon.deep} />
                </radialGradient>
              </defs>

              {/* Sculpted Balloon Oval */}
              <path
                d="M55 8 C82 8 98 30 98 58 C98 86 78 108 55 113 C32 108 12 86 12 58 C12 30 28 8 55 8 Z"
                fill={`url(#${balloon.gradientId})`}
              />

              {/* Subtle Champagne Specular Silk Sheen */}
              <ellipse
                cx="37"
                cy="36"
                rx="10"
                ry="19"
                transform="rotate(-18 37 36)"
                fill="rgba(255,255,255,0.42)"
              />
              <circle cx="31" cy="59" r="3.2" fill="rgba(255,255,255,0.35)" />

              {/* Balloon Knot */}
              <path d="M51 112 L59 112 L56.5 118 L53.5 118 Z" fill={balloon.knot} />

              {/* Trailing Gold Ribbon String */}
              <g style={{ transformOrigin: '55px 118px', animation: 'bb-string-sway 1.4s ease-in-out infinite' }}>
                <path
                  d="M55 118 C49 135 61 148 53 163 C48 172 56 179 54 184"
                  fill="none"
                  stroke="#D6B477"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeOpacity="0.85"
                />
              </g>
            </svg>
          </div>
        ))}

        {/* ACT 2: Luxury Gift Box Assembles from the Converging Balloons */}
        <div
          style={{ animation: 'bb-gift-stage-hold 1920ms 1520ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
          className="relative flex flex-col items-center justify-center"
        >
          <svg
            viewBox="0 0 220 220"
            className="h-44 w-44 drop-shadow-[0_28px_46px_rgba(18,6,8,0.62)] sm:h-52 sm:w-52"
          >
            <defs>
              <linearGradient id="bbGiftBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#852B3D" />
                <stop offset="52%" stopColor="#5B1725" />
                <stop offset="100%" stopColor="#351118" />
              </linearGradient>
              <linearGradient id="bbGiftLidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6D1E2E" />
                <stop offset="50%" stopColor="#8C2F42" />
                <stop offset="100%" stopColor="#4F1320" />
              </linearGradient>
              <linearGradient id="bbGoldSilk" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5E7CB" />
                <stop offset="48%" stopColor="#D6B477" />
                <stop offset="100%" stopColor="#9C7636" />
              </linearGradient>
            </defs>

            {/* Box Base */}
            <g
              style={{
                transformOrigin: '110px 140px',
                animation: 'bb-gift-base 620ms 1540ms cubic-bezier(0.16, 1, 0.3, 1) both',
              }}
            >
              <ellipse cx="110" cy="194" rx="64" ry="9" fill="rgba(15,5,7,0.55)" />
              <rect
                x="44"
                y="96"
                width="132"
                height="94"
                rx="10"
                fill="url(#bbGiftBodyGrad)"
                stroke="#D6B477"
                strokeWidth="1.5"
                strokeOpacity="0.65"
              />
              {/* Ivory interior subtle trim */}
              <line x1="46" y1="100" x2="174" y2="100" stroke="#FFF9F1" strokeWidth="1" strokeOpacity="0.25" />
            </g>

            {/* Horizontal Champagne Silk Ribbon */}
            <g
              style={{
                transformOrigin: '110px 143px',
                animation: 'bb-gift-ribbon-h 440ms 1760ms cubic-bezier(0.16, 1, 0.3, 1) both',
              }}
            >
              <rect x="44" y="134" width="132" height="17" fill="url(#bbGoldSilk)" />
            </g>

            {/* Vertical Champagne Silk Ribbon */}
            <g
              style={{
                transformOrigin: '110px 143px',
                animation: 'bb-gift-ribbon-v 440ms 1700ms cubic-bezier(0.16, 1, 0.3, 1) both',
              }}
            >
              <rect x="100" y="96" width="20" height="94" fill="url(#bbGoldSilk)" />
            </g>

            {/* Sculpted Box Lid */}
            <g
              style={{
                transformOrigin: '110px 88px',
                animation: 'bb-gift-lid 560ms 1860ms cubic-bezier(0.16, 1, 0.3, 1) both',
              }}
            >
              <rect
                x="36"
                y="74"
                width="148"
                height="28"
                rx="7"
                fill="url(#bbGiftLidGrad)"
                stroke="#D6B477"
                strokeWidth="1.6"
              />
              <rect x="99" y="74" width="22" height="28" fill="url(#bbGoldSilk)" />
            </g>

            {/* Champagne Bow & Bubble & Bloom Wax Medallion */}
            <g
              style={{
                transformOrigin: '110px 72px',
                animation: 'bb-gift-bow 560ms 2040ms cubic-bezier(0.22, 1.25, 0.36, 1) both',
              }}
            >
              {/* Left & Right Ribbon Tails */}
              <path d="M104 74 C90 80 76 92 67 98 L81 97 L92 84 Z" fill="url(#bbGoldSilk)" />
              <path d="M116 74 C130 80 144 92 153 98 L139 97 L128 84 Z" fill="url(#bbGoldSilk)" />

              {/* Left & Right Sculpted Bow Loops */}
              <path
                d="M108 72 C90 42 54 44 62 66 C67 78 90 76 108 72 Z"
                fill="url(#bbGoldSilk)"
                stroke="#FFF9F1"
                strokeWidth="0.9"
                strokeOpacity="0.6"
              />
              <path
                d="M112 72 C130 42 166 44 158 66 C153 78 130 76 112 72 Z"
                fill="url(#bbGoldSilk)"
                stroke="#FFF9F1"
                strokeWidth="0.9"
                strokeOpacity="0.6"
              />

              {/* Inner Bow Folds */}
              <path d="M105 71 C94 56 76 58 79 68 C82 74 96 74 105 71 Z" fill="#9C7636" fillOpacity="0.45" />
              <path d="M115 71 C126 56 144 58 141 68 C138 74 124 74 115 71 Z" fill="#9C7636" fillOpacity="0.45" />

              {/* Center Gold Medallion Seal */}
              <circle cx="110" cy="70" r="10.5" fill="#FFF9F1" stroke="#D6B477" strokeWidth="2.2" />
              <circle cx="110" cy="70" r="5.5" fill="#5B1725" />
              <circle cx="110" cy="70" r="2" fill="#D6B477" />
            </g>
          </svg>

          {/* Editorial Atelier Signature */}
          <div
            style={{ animation: 'bb-intro-caption 1300ms 2100ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
            className="mt-1 text-center"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-soft">
              Bubble &amp; Bloom Atelier
            </p>
            <p className="mt-1.5 font-serif text-lg tracking-wide text-cream sm:text-xl">
              From Floating Wishes to Keepsake Gifts
            </p>
          </div>
        </div>
      </div>

      {/* Unobtrusive Skip Intro Trigger */}
      <button
        type="button"
        onClick={onComplete}
        className="pointer-events-auto absolute bottom-6 right-6 rounded-full border border-white/25 bg-chocolate/50 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/90 backdrop-blur-md transition hover:border-gold hover:bg-burgundy/80 sm:bottom-9 sm:right-10"
      >
        Skip Intro
      </button>
    </div>
  );
}
