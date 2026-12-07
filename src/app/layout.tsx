import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from '@/components/providers/Providers';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';
import './globals.css';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Bubble & Bloom | Luxury Gift Boxes & Balloon Bouquets',
    template: '%s | Bubble & Bloom',
  },
  description:
    'Modern luxury gifting studio offering sculptural balloon bouquets, curated gift boxes, birthday surprises, personalised keepsakes, and floral gift combos delivered across Sri Lanka.',
  openGraph: {
    title: 'Bubble & Bloom | Luxury Gift Boxes & Balloon Bouquets',
    description:
      'Handcrafted balloon bouquets, luxury gift boxes, birthday surprises, and personalised gifts delivered across Sri Lanka.',
    type: 'website',
    locale: 'en_LK',
    siteName: 'Bubble & Bloom',
  },
};

export const viewport: Viewport = {
  themeColor: '#fff8f0',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Providers>
          {children}
          <FloatingWhatsApp />
        </Providers>
      </body>
    </html>
  );
}
