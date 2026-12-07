import Image from 'next/image';
import { RegisterForm } from '@/components/account/RegisterForm';
import { getPublishedWebsiteImages } from '@/lib/website-images';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Create account' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, websiteImages] = await Promise.all([searchParams, getPublishedWebsiteImages()]);
  const showcase = websiteImages['other.registerShowcase'];
  return (
    <div className="container-site py-12 sm:py-16">
      <div className="grid overflow-hidden border border-line bg-paper lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="relative h-full min-h-[620px] bg-chocolate">
            {showcase?.url && (
              <Image
                src={showcase.url}
                alt={showcase.alt || 'A hand-wrapped Bubble & Bloom gift'}
                fill
                sizes="50vw"
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 p-10 text-white">
              <p className="text-[8px] uppercase tracking-[0.28em] text-cream/70">A little more personal</p>
              <p className="mt-3 max-w-xs font-serif text-3xl leading-tight">
                Save your addresses, revisit your gifts and track every delivery.
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
          <p className="eyebrow mb-4">Join the studio</p>
          <h1 className="display text-4xl">Create account</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A simple account for your gifting history, saved delivery details and order updates.
          </p>
          <div className="mt-8">
            <RegisterForm next={next || ''} />
          </div>
        </div>
      </div>
    </div>
  );
}
