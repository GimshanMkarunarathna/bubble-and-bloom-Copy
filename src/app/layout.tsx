import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Providers } from '@/components/providers/Providers';
import './globals.css';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Bubble & Bloom | Premium Gifting',
    template: '%s | Bubble & Bloom',
  },
  description:
    'Premium gift boxes, balloon arrangements, floral creations and personalised gifts, made to order in Sri Lanka.',
  openGraph: {
    title: 'Bubble & Bloom | Premium Gifting',
    description:
      'Thoughtful, beautifully made gifts for life’s little celebrations. Personalised gift boxes, florals and balloons.',
    type: 'website',
    locale: 'en_LK',
    siteName: 'Bubble & Bloom',
  },
};

export const viewport: Viewport = {
  themeColor: '#faf6f1',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
