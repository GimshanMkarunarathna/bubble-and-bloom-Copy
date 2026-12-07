import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const EMBLEM = '/brand/bubble-and-bloom-emblem.png';

const sealSize = {
  sm: 'h-9 w-9 sm:h-10 sm:w-10',
  md: 'h-[52px] w-[52px]',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
} as const;

const wordSize = {
  sm: 'text-[14px] sm:text-[16px]',
  md: 'text-[19px] sm:text-[21px]',
  lg: 'text-[24px]',
  xl: 'text-[30px]',
} as const;

const tagSize = {
  sm: 'text-[9px] tracking-[0.16em] sm:text-[9.5px] sm:tracking-[0.2em]',
  md: 'text-[9.5px] tracking-[0.22em]',
  lg: 'text-[10px] tracking-[0.24em]',
  xl: 'text-[11px] tracking-[0.26em]',
} as const;

type SealSize = keyof typeof sealSize;

export function BrandSeal({
  className,
  size = 'md',
  priority = false,
  alt = '',
  src = EMBLEM,
}: {
  className?: string;
  size?: SealSize;
  priority?: boolean;
  alt?: string;
  src?: string;
}) {
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full border border-gold/75 bg-ivory p-[3px] ring-1 ring-inset ring-white/70',
        'shadow-[0_10px_30px_-18px_rgba(74,36,23,.55),0_0_0_4px_rgba(216,180,119,.08)]',
        sealSize[size],
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={512}
          height={512}
          priority={priority}
          sizes="120px"
          className="h-full w-full rounded-full object-contain"
        />
      ) : (
        <span className="font-serif text-[10px] tracking-[0.08em] text-gold-ink">B&amp;B</span>
      )}
    </span>
  );
}

type LogoProps = {
  brandName: string;
  tagline: string;
  logoUrl?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  tone?: 'dark' | 'light';
  stacked?: boolean;
};

function Wordmark({ brandName }: { brandName: string }) {
  const [first, ...rest] = brandName.split('&');
  if (rest.length === 0) return <>{brandName}</>;
  return (
    <>
      {first}
      <span className="px-[0.08em] text-gold">&amp;</span>
      {rest.join('&')}
    </>
  );
}

export function Logo({
  brandName,
  tagline,
  logoUrl,
  className,
  size = 'md',
  href = '/',
  tone = 'dark',
  stacked = false,
}: LogoProps) {
  const resolvedLogoSrc = logoUrl === undefined ? EMBLEM : logoUrl;
  const content = (
    <span className={cn('flex min-w-0 items-center gap-2.5 sm:gap-3', stacked && 'flex-col gap-3 text-center')}>
      <BrandSeal size={size} priority alt="" src={resolvedLogoSrc} />
      <span className={cn('block min-w-0', stacked && 'flex flex-col items-center')}>
        <span
          className={cn(
            'block whitespace-nowrap font-serif uppercase leading-none',
            tone === 'light' ? 'text-cream' : 'text-ink',
            wordSize[size],
          )}
          style={{ letterSpacing: size === 'sm' ? '0.13em' : '0.16em' }}
        >
          <Wordmark brandName={brandName} />
        </span>
        <span
          className={cn(
            'mt-1.5 items-center gap-2 font-sans uppercase',
            tone === 'light' ? 'text-gold-soft/80' : 'text-gold-ink',
            tagSize[size],
            stacked ? 'flex justify-center' : 'hidden sm:flex',
          )}
        >
          <span aria-hidden className={cn('h-px w-4', tone === 'light' ? 'bg-gold/50' : 'bg-gold/60')} />
          <span className="whitespace-nowrap">{tagline}</span>
          <span aria-hidden className={cn('h-px w-4', tone === 'light' ? 'bg-gold/50' : 'bg-gold/60')} />
        </span>
      </span>
    </span>
  );

  if (!href) return <span className={className}>{content}</span>;

  return (
    <Link href={href} aria-label={`${brandName} — home`} className={cn('group inline-flex', className)}>
      {content}
    </Link>
  );
}
