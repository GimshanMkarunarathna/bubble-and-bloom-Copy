import type { CSSProperties } from 'react';

/* Deterministic particles keep server and client markup identical. */
const flakes = Array.from({ length: 30 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  size: 2 + (index % 3),
  delay: -((index * 7) % 22),
  duration: 14 + (index % 7) * 2.5,
  drift: ((index % 5) - 2) * 28,
  opacity: 0.35 + (index % 4) * 0.14,
}));

const stars = [
  { top: '12%', left: '6%', size: 13, delay: 0 },
  { top: '26%', left: '92%', size: 9, delay: 1.4 },
  { top: '58%', left: '4%', size: 8, delay: 2.6 },
  { top: '70%', left: '88%', size: 12, delay: 0.8 },
  { top: '8%', left: '58%', size: 7, delay: 3.1 },
];

export function Snowfall() {
  return (
    <div aria-hidden className="seasonal-decor pointer-events-none fixed inset-0 z-[45] overflow-hidden">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="seasonal-snow"
          style={
            {
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDelay: `${flake.delay}s`,
              animationDuration: `${flake.duration}s`,
              '--drift': `${flake.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function GoldSparkles({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {stars.map((star, index) => (
        <span
          key={index}
          className="seasonal-star select-none font-serif"
          style={{ top: star.top, left: star.left, fontSize: star.size, animationDelay: `${star.delay}s` }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}

const bulbs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function FairyLights() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-16 overflow-hidden sm:block">
      <div className="container-site flex h-full items-start justify-between">
        {bulbs.map((bulb) => (
          <span key={bulb} className="flex flex-col items-center" style={{ transform: `translateY(${(bulb % 4) * 2}px)` }}>
            <span
              className="block w-px bg-gradient-to-b from-gold/60 to-gold/10"
              style={{ height: 10 + ((bulb * 7) % 26) }}
            />
            <span
              className="fairy-bulb block h-1.5 w-1.5 rounded-full bg-[#fff2d2] shadow-[0_0_10px_3px_rgba(216,180,119,.45)]"
              style={{ animationDelay: `${(bulb % 6) * 0.55}s` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

export function HangingOrnaments() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden justify-end gap-10 pr-10 sm:flex lg:pr-20">
      {[
        { size: 34, color: 'from-[#f6c6c5] via-[#e7a99f] to-[#b76b5f]', delay: '0s', drop: 8 },
        { size: 26, color: 'from-[#f4e3c6] via-[#d8b477] to-[#a98344]', delay: '1.1s', drop: 22 },
        { size: 20, color: 'from-[#fff3ea] via-[#e6c7bd] to-[#c08b7c]', delay: '2.3s', drop: 14 },
      ].map((ornament, index) => (
        <span key={index} className="block animate-sway" style={{ animationDelay: ornament.delay, marginTop: ornament.drop }}>
          <span className="ornament-string" style={{ height: 54 + index * 14 }} />
          <span className="ornament-cap" />
          <span
            className={`ornament-ball block bg-gradient-to-br ${ornament.color}`}
            style={{ width: ornament.size, height: ornament.size }}
          />
        </span>
      ))}
    </div>
  );
}

export function PineSprig({ className = '' }: { className?: string }) {
  const needles = [
    { x: 30, y: 118, dx: -14, dy: -12 },
    { x: 42, y: 111, dx: 14, dy: -14 },
    { x: 54, y: 104, dx: -15, dy: -13 },
    { x: 66, y: 97, dx: 15, dy: -15 },
    { x: 78, y: 90, dx: -14, dy: -13 },
    { x: 90, y: 83, dx: 14, dy: -15 },
    { x: 102, y: 76, dx: -13, dy: -14 },
    { x: 114, y: 69, dx: 13, dy: -15 },
    { x: 126, y: 62, dx: -12, dy: -14 },
    { x: 138, y: 55, dx: 12, dy: -15 },
    { x: 150, y: 48, dx: -11, dy: -13 },
    { x: 162, y: 41, dx: 10, dy: -13 },
  ];

  return (
    <svg viewBox="0 0 220 150" fill="none" className={className} aria-hidden>
      <path d="M8 138C58 122 118 94 176 34" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity=".75" />
      {needles.map((needle, index) => (
        <g key={index} stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".7">
          <path d={`M${needle.x} ${needle.y}l${needle.dx} ${needle.dy}`} />
          <path d={`M${needle.x + 2} ${needle.y - 2}l${needle.dx * 0.55} ${needle.dy * 1.5}`} />
        </g>
      ))}
      <circle cx="70" cy="96" r="2.4" fill="#d8b477" />
      <circle cx="112" cy="68" r="2" fill="#d8b477" />
      <circle cx="152" cy="43" r="2.2" fill="#d8b477" />
    </svg>
  );
}

export function BowMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden>
      <path
        d="M32 20c-7-10-17-12-22-7-5 6 3 13 22 9M32 20c7-10 17-12 22-7 5 6-3 13-22 9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M32 20c-4 4-7 8-9 14M32 20c4 4 7 8 9 14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="32" cy="20" r="2.4" fill="currentColor" />
    </svg>
  );
}

export function SeasonalDecor() {
  return <Snowfall />;
}
