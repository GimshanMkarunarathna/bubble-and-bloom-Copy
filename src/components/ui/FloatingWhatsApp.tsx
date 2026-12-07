'use client';

const WHATSAPP_URL =
  'https://wa.me/94711308487?text=Hello%21%20I%27m%20interested%20in%20your%20gift%20collection.%20Could%20you%20please%20share%20more%20details%3F';

export function FloatingWhatsApp() {
  return (
    <div className="no-print fixed bottom-5 right-5 z-[55] sm:bottom-7 sm:right-7">
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Bubble & Bloom on WhatsApp"
        className="group relative flex items-center gap-3 rounded-full border border-emerald-400/45 bg-white/75 p-2 pr-2 shadow-[0_18px_40px_-14px_rgba(16,185,129,0.42),0_10px_28px_-14px_rgba(74,36,23,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/70 hover:bg-white/90 hover:shadow-[0_24px_48px_-12px_rgba(16,185,129,0.52),inset_0_1px_0_rgba(255,255,255,0.95)] sm:p-2 sm:pr-4 animate-float-whatsapp"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-0.5 rounded-full bg-gradient-to-tr from-emerald-400/25 via-white/40 to-emerald-300/25 opacity-75 blur-[6px] transition-opacity duration-300 group-hover:opacity-100"
        />
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_18px_-6px_rgba(18,140,126,0.65)] transition-transform duration-300 group-hover:scale-105">
          <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current" aria-hidden="true">
            <path d="M16.004 3.2c-7.058 0-12.8 5.742-12.8 12.8 0 2.256.588 4.46 1.706 6.404L3.1 28.8l6.564-1.722a12.74 12.74 0 0 0 6.34 1.682h.006c7.058 0 12.8-5.742 12.8-12.8s-5.748-12.76-12.806-12.76zm7.448 18.086c-.312.878-1.816 1.678-2.518 1.784-.644.098-1.46.138-2.354-.148-.542-.172-1.238-.4-2.13-.784-3.75-1.618-6.198-5.388-6.386-5.638-.186-.25-1.524-2.028-1.524-3.868s.964-2.744 1.306-3.12c.342-.376.748-.47.996-.47.25 0 .498.002.716.012.23.012.538-.088.842.642.312.752 1.06 2.586 1.154 2.774.094.188.156.408.032.658-.124.25-.186.408-.374.626-.186.22-.392.49-.56.658-.186.188-.38.392-.164.768.218.376.968 1.596 2.078 2.586 1.428 1.274 2.632 1.668 3.008 1.856.374.188.592.156.81-.094.218-.25.936-1.092 1.186-1.468.25-.376.498-.312.842-.188.342.126 2.182 1.03 2.556 1.218.374.188.624.282.716.438.094.156.094.906-.218 1.784z" />
          </svg>
        </span>
        <span className="relative hidden text-left sm:block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
            WhatsApp Studio
          </span>
          <span className="block text-[12px] font-medium text-ink">
            Chat with us
          </span>
        </span>
      </a>
    </div>
  );
}
