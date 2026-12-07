import Image from 'next/image';
import Link from 'next/link';
import { LoginForm } from '@/components/account/LoginForm';
import { getPublishedWebsiteImages } from '@/lib/website-images';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, websiteImages] = await Promise.all([searchParams, getPublishedWebsiteImages()]);
  const showcase = websiteImages['other.loginShowcase'];
  return (
    <div className="container-site py-12 sm:py-16">
      <div className="grid overflow-hidden border border-line bg-paper lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="relative h-full min-h-[560px] bg-chocolate">
            {showcase?.url && (
              <Image
                src={showcase.url}
                alt={showcase.alt || 'Bubble & Bloom floral studio'}
                fill
                sizes="50vw"
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 p-10 text-white">
              <p className="text-[8px] uppercase tracking-[0.28em] text-cream/70">The studio</p>
              <p className="mt-3 max-w-xs font-serif text-3xl leading-tight">
                A quieter way to keep your gifting in one place.
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
          <p className="eyebrow mb-4">Welcome back</p>
          <h1 className="display text-4xl">Sign in</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Access your orders, addresses and saved details. Guest checkout is always available.
          </p>
          <div className="mt-8">
            <LoginForm next={next || ''} />
          </div>
          <p className="mt-8 border-t border-line pt-5 text-[11px] text-muted">
            Prefer to shop as a guest?{' '}
            <Link href="/shop" className="text-rose-ink underline underline-offset-4">Continue browsing</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
