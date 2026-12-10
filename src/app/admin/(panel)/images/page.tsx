import { requireAdmin } from '@/lib/auth';
import { getWebsiteImageManagerData } from '@/lib/website-images';
import { WebsiteImageManager } from '@/components/admin/WebsiteImageManager';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Website Content & Image Manager' };

export default async function AdminWebsiteImagesPage() {
  await requireAdmin();
  const initialData = await getWebsiteImageManagerData();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2">Storefront Media Control</p>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Website Content &amp; Image Manager</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Upload, replace, or remove any image displayed across Bubble &amp; Bloom — including homepage slides,
          collection banners, category cards, product galleries, editorial pages, and brand seals. Uploads are stored
          persistently in the database and sync live across the storefront.
        </p>
      </div>

      <WebsiteImageManager initialData={initialData} />
    </div>
  );
}
