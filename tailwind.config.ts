import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fff8f0',
        paper: '#ffffff',
        blush: '#f9ebdd',
        pink: '#f6c6c5',
        rose: '#d99a87',
        'rose-ink': '#a75f53',
        'gold': '#d8b477',
        'gold-soft': '#efe1c8',
        'gold-ink': '#8a6a38',
        ink: '#4a2417',
        'ink-soft': '#6b4a3a',
        muted: '#7c6253',
        line: '#eddfcf',
        'line-strong': '#dcc6ae',
        ivory: '#fff8f0',
        champagne: '#d8b477',
        chocolate: '#4a2417',
        rosegold: '#d99a87',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        site: '1280px',
      },
      boxShadow: {
        soft: '0 24px 60px -42px rgba(74,36,23,.32)',
        lift: '0 40px 90px -52px rgba(74,36,23,.5)',
        gold: '0 18px 50px -32px rgba(216,180,119,.55)',
      },
      letterSpacing: {
        label: '0.18em',
        wide: '0.24em',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'none' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1.5deg)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-16px) rotate(-2deg)' },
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
        'fade-up': 'fade-up .7s cubic-bezier(.22,.61,.36,1) both',
        'fade-in': 'fade-in .4s ease both',
        'slide-in': 'slide-in .35s cubic-bezier(.22,.61,.36,1) both',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float-slow 11s ease-in-out infinite',
        twinkle: 'twinkle 4.5s ease-in-out infinite',
        sway: 'sway 9s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
