import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF9F1',
        ivory: '#FFF9F1',
        paper: '#FFFFFF',
        blush: '#F3DFDC',
        pink: '#ECCBC6',
        rose: '#9E4D5D',
        'rose-ink': '#762536',
        burgundy: '#5B1725',
        wine: '#762536',
        gold: '#D6B477',
        champagne: '#D6B477',
        'gold-soft': '#EFE1C6',
        'gold-ink': '#8A662B',
        ink: '#35221F',
        chocolate: '#35221F',
        'ink-soft': '#5A3D37',
        muted: '#7A5E58',
        rosegold: '#C8927B',
        line: '#EADAD2',
        'line-strong': '#D6BEB3',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        site: '1380px',
      },
      boxShadow: {
        soft: '0 24px 60px -40px rgba(53,34,31,.24)',
        lift: '0 36px 88px -44px rgba(53,34,31,.38)',
        gold: '0 18px 46px -24px rgba(214,180,119,.52)',
        burgundy: '0 28px 70px -38px rgba(91,23,37,.46)',
        glass: '0 20px 50px -24px rgba(53,34,31,.22), inset 0 1px 0 rgba(255,255,255,.72)',
        'glass-sm': '0 12px 32px -16px rgba(53,34,31,.16), inset 0 1px 0 rgba(255,255,255,.65)',
      },
      letterSpacing: {
        label: '0.16em',
        wide: '0.22em',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(22px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(.95) translateY(10px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'slide-in': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'none' },
        },
        'mask-rise': {
          from: { opacity: '0', transform: 'translate3d(0, 100%, 0)' },
          to: { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1.08) translate3d(0, 0, 0)' },
          '100%': { transform: 'scale(1) translate3d(-0.6%, -0.4%, 0)' },
        },
        marquee: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        'slide-progress': {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        'curtain-left': {
          '0%': { transform: 'translate3d(0, 0, 0) scaleX(1)' },
          '15%': { transform: 'translate3d(0, 0, 0) scaleX(1)' },
          '100%': { transform: 'translate3d(-104%, 0, 0) scaleX(0.92)' },
        },
        'curtain-right': {
          '0%': { transform: 'translate3d(0, 0, 0) scaleX(1)' },
          '15%': { transform: 'translate3d(0, 0, 0) scaleX(1)' },
          '100%': { transform: 'translate3d(104%, 0, 0) scaleX(0.92)' },
        },
        'curtain-crest': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '20%': { opacity: '1', transform: 'scale(1)' },
          '65%': { opacity: '1', transform: 'scale(1.03)' },
          '100%': { opacity: '0', transform: 'scale(1.12)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1.2deg)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(-1.5deg)' },
        },
        'float-whatsapp': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '.25', transform: 'scale(.85)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-2.5deg)' },
          '50%': { transform: 'rotate(2.5deg)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '.55' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'snow-fall': {
          '0%': { transform: 'translate3d(0, -12vh, 0)' },
          '100%': { transform: 'translate3d(var(--drift, 0px), 112vh, 0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .85s cubic-bezier(.16,1,.3,1) both',
        'fade-in': 'fade-in .45s ease both',
        'scale-in': 'scale-in .5s cubic-bezier(.16,1,.3,1) both',
        'slide-in': 'slide-in .4s cubic-bezier(.16,1,.3,1) both',
        'mask-rise': 'mask-rise .9s cubic-bezier(.16,1,.3,1) both',
        'ken-burns': 'ken-burns 8s cubic-bezier(.25,.46,.45,.94) forwards',
        marquee: 'marquee 34s linear infinite',
        float: 'float 6.5s ease-in-out infinite',
        'float-slow': 'float-slow 10s ease-in-out infinite',
        'float-whatsapp': 'float-whatsapp 4.2s ease-in-out infinite',
        twinkle: 'twinkle 4.5s ease-in-out infinite',
        sway: 'sway 9s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
