import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { getPublishedWebsiteImages } from '@/lib/website-images';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Studio admin' };

export default async function AdminLoginPage() {
  let admin: Awaited<ReturnType<typeof getCurrentAdmin>> = null;
  let initialError = '';
  try {
    admin = await getCurrentAdmin();
  } catch (error) {
    console.error('[admin-login] Could not read the admin session:', error);
    initialError =
      'The studio database is unavailable, so sign-in cannot start a persistent session. Please contact the site owner.';
  }

  const [settings, websiteImages] = await Promise.all([getSettings(), getPublishedWebsiteImages()]);
  if (admin) redirect('/admin');
  const backdrop = websiteImages['other.adminLoginBackdrop'];

  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-[1.1fr_0.9fr]">
      <div className="relative hidden bg-ink lg:block">
        {backdrop?.url && (
          <Image
            src={backdrop.url}
            alt={backdrop.alt || 'Bubble & Bloom gift boxes'}
            fill
            priority
            sizes="55vw"
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        <div className="absolute inset-0 flex flex-col justify-between p-12 text-white">
          <p className="font-serif text-xl uppercase tracking-[0.18em]">{settings.brandName}</p>
          <div>
            <p className="text-[8px] uppercase tracking-[0.28em] text-gold-soft">The studio dashboard</p>
            <h1 className="mt-4 max-w-md font-serif text-5xl font-light leading-[1.08]">
              Every detail, quietly in hand.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
              Orders, inventory, billing and the people you gift to — all in one considered workspace.
            </p>
          </div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-cream/40">Authorised staff only</p>
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-10 block text-[10px] uppercase tracking-label text-muted hover:text-rose-ink">
            ← Back to storefront
          </Link>
          <p className="eyebrow mb-4">Studio admin</p>
          <h2 className="display text-4xl">Welcome back.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">Sign in to manage the studio.</p>
          <div className="mt-8">
            <AdminLoginForm initialError={initialError} />
          </div>
          <p className="mt-8 border-t border-line pt-5 text-[10px] leading-relaxed text-muted">
            Admin credentials are configured through environment variables and seeded with the database.
          </p>
        </div>
      </div>
    </div>
  );
}
