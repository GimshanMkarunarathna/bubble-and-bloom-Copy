import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSettings, isSeasonActive } from '@/lib/settings';
import { getPublishedWebsiteImages } from '@/lib/website-images';
import { ProductCard } from '@/components/ui/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ShopControls } from '@/components/shop/ShopControls';
import { cn } from '@/lib/utils';
import { Gift, ChevronDown, SlidersHorizontal, Snowflake, X } from 'lucide-react';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

const priceRanges = [
  { key: 'under-10k', label: 'Under Rs 10,000', min: 0, max: 1000000 },
  { key: '10-20k', label: 'Rs 10,000 – 20,000', min: 1000000, max: 2000000 },
  { key: '20-35k', label: 'Rs 20,000 – 35,000', min: 2000000, max: 3500000 },
  { key: 'over-35k', label: 'Rs 35,000+', min: 3500000, max: Number.MAX_SAFE_INTEGER },
];

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] || '' : value || '';
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const q = first(raw.q).trim();
  const categorySlug = first(raw.category);
  const sort = first(raw.sort) || 'featured';
  const priceKey = first(raw.price);
  const page = Math.max(1, Number.parseInt(first(raw.page), 10) || 1);

  const range = priceRanges.find((entry) => entry.key === priceKey);
  const category = categorySlug
    ? await prisma.category.findUnique({ where: { slug: categorySlug }, include: { _count: { select: { products: true } } } })
    : null;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(categorySlug && category ? { categoryId: category.id } : {}),
    ...(priceKey && range ? { price: { gte: range.min, lt: range.max } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { shortDescription: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { category: { name: { contains: q, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === 'new'
      ? [{ createdAt: 'desc' }]
      : sort === 'price-asc'
        ? [{ price: 'asc' }]
        : sort === 'price-desc'
          ? [{ price: 'desc' }]
          : sort === 'name'
            ? [{ name: 'asc' }]
            : [{ isFeatured: 'desc' }, { createdAt: 'desc' }];

  const [categories, total, products, settings, websiteImages] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    }),
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: 'asc' }, take: 2 },
        options: { orderBy: { sortOrder: 'asc' } },
        category: true,
      },
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    getSettings(),
    getPublishedWebsiteImages(),
  ]);

  const headerBannerUrl = category ? category.image || '' : websiteImages['shop.defaultBanner']?.url || '';
  const headerBannerAlt = category
    ? category.name
    : websiteImages['shop.defaultBanner']?.alt || 'Curated luxury gift hampers and floating balloons';
  const sidebarCardImage = websiteImages['shop.sidebarCardImage'];
  const seasonal = isSeasonActive(settings);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(patch: Record<string, string | null>) {
    const params = new URLSearchParams();
    const current: Record<string, string> = { q, category: categorySlug, sort, price: priceKey };
    for (const [key, value] of Object.entries({ ...current, ...patch })) {
      if (value) params.set(key, value);
    }
    return `/shop?${params.toString()}`;
  }

  const isFiltered = Boolean(q || categorySlug || priceKey);
  const visibleCategories = categories.filter((entry) => (entry._count?.products ?? 0) > 0);

  const filterContent = (
    <>
      <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-ink">Collections</h2>
        <ul className="mt-3 space-y-1">
          <li>
            <Link
              href={buildHref({ category: null, page: null })}
              className={cn(
                'flex items-center justify-between rounded-xl px-3 py-2 text-[13px] transition',
                !categorySlug
                  ? 'bg-blush/85 font-semibold text-burgundy'
                  : 'text-ink-soft hover:bg-cream hover:text-ink',
              )}
            >
              All gifts
            </Link>
          </li>
          {visibleCategories.map((entry) => (
            <li key={entry.id}>
              <Link
                href={buildHref({ category: entry.slug, page: null })}
                className={cn(
                  'flex items-center justify-between rounded-xl px-3 py-2 text-[13px] transition',
                  categorySlug === entry.slug
                    ? 'bg-blush/85 font-semibold text-burgundy'
                    : 'text-ink-soft hover:bg-cream hover:text-ink',
                )}
              >
                <span className="truncate pr-2">{entry.name}</span>
                <span className="text-[11px] tabular-nums text-muted">{entry._count?.products ?? ''}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-ink">Price Range</h2>
        <ul className="mt-3 space-y-1">
          {priceRanges.map((entry) => (
            <li key={entry.key}>
              <Link
                href={buildHref({ price: priceKey === entry.key ? null : entry.key, page: null })}
                className={cn(
                  'flex items-center justify-between rounded-xl px-3 py-2 text-[13px] transition',
                  priceKey === entry.key
                    ? 'bg-blush/85 font-semibold text-burgundy'
                    : 'text-ink-soft hover:bg-cream hover:text-ink',
                )}
              >
                <span>{entry.label}</span>
                {priceKey === entry.key && <X className="h-3.5 w-3.5" />}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-blush/55 p-5">
        {sidebarCardImage?.url && (
          <div className="relative mb-4 aspect-[5/3] overflow-hidden rounded-xl border border-gold/25 bg-paper">
            <Image src={sidebarCardImage.url} alt={sidebarCardImage.alt || 'Bubble & Bloom studio'} fill sizes="220px" className="object-cover" />
          </div>
        )}
        <Gift className="h-5 w-5 text-burgundy" strokeWidth={1.4} />
        <p className="mt-3 font-serif text-xl leading-snug text-ink">Need curated styling?</p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Tell us the occasion and our studio will assemble a bespoke shortlist.
        </p>
        <Link href="/contact" className="link-underline mt-4 inline-flex">
          Ask the studio
        </Link>
      </div>
    </>
  );

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,#FFF9F1_0%,#F3DFDC_100%)] pb-12 pt-10 sm:pb-16 sm:pt-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
        <div className="container-site relative">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-label text-muted">
            <Link href="/" className="hover:text-burgundy">Home</Link>
            <span className="text-gold">/</span>
            <span className="text-ink">Shop</span>
            {category && (
              <>
                <span className="text-gold">/</span>
                <span className="text-burgundy">{category.name}</span>
              </>
            )}
          </nav>

          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow mb-4">{category ? 'Curated Collection' : seasonal ? 'Seasonal Atelier Edit' : 'The Gift Edit'}</p>
              <h1 className="display text-[clamp(2.5rem,5.4vw,4.5rem)] text-ink">
                {category ? category.name : q ? `Results for “${q}”` : 'Beautifully Considered'}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                {category?.description ||
                  'Sculptural helium balloons, keepsake gift boxes, eternal silk florals, and personal touches wrapped in our Colombo studio.'}
              </p>
              {seasonal && (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/45 bg-ivory/85 px-4 py-2 text-[10px] font-medium uppercase tracking-label text-burgundy">
                  <Snowflake className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} /> Complimentary signature wrapping on seasonal orders
                </p>
              )}
            </div>

            {headerBannerUrl && (
              <div className="relative hidden h-40 w-60 overflow-hidden rounded-t-[110px] rounded-b-2xl border border-gold/45 bg-paper p-1.5 shadow-soft sm:block">
                <div className="relative h-full w-full overflow-hidden rounded-t-[102px] rounded-b-xl">
                  <Image src={headerBannerUrl} alt={headerBannerAlt} fill sizes="240px" className="object-cover" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-site py-8 sm:py-12">
        <Suspense fallback={<div className="h-14 border-y border-line" />}>
          <ShopControls total={total} categoryCount={visibleCategories.length} />
        </Suspense>

        <div className="mt-8 grid gap-8 lg:grid-cols-[235px_1fr] lg:gap-10">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <details className="group rounded-2xl border border-line bg-paper lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[11px] font-semibold uppercase tracking-label text-ink [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-burgundy" strokeWidth={1.6} />
                  Filter collections &amp; price
                </span>
                <ChevronDown className="h-4 w-4 text-muted transition group-open:rotate-180" strokeWidth={1.6} />
              </summary>
              <div className="space-y-4 border-t border-line p-4">{filterContent}</div>
            </details>
            <div className="hidden space-y-5 lg:block">{filterContent}</div>
          </aside>

          <div>
            {isFiltered && (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-label text-muted">Active filters:</span>
                {q && (
                  <Link href={buildHref({ q: null })} className="badge gap-1.5 hover:border-burgundy">
                    “{q}” <X className="h-3 w-3" />
                  </Link>
                )}
                {category && (
                  <Link href={buildHref({ category: null })} className="badge gap-1.5 hover:border-burgundy">
                    {category.name} <X className="h-3 w-3" />
                  </Link>
                )}
                {range && (
                  <Link href={buildHref({ price: null })} className="badge gap-1.5 hover:border-burgundy">
                    {range.label} <X className="h-3 w-3" />
                  </Link>
                )}
                <Link href="/shop" className="ml-1 text-[10px] font-semibold uppercase tracking-label text-burgundy underline underline-offset-4">
                  Clear all
                </Link>
              </div>
            )}

            {products.length === 0 ? (
              <EmptyState
                icon={<Gift className="h-8 w-8" />}
                title="Nothing matches just yet"
                description="We could not find a gift matching those filters. Browse another collection or message our studio."
                action={{ label: 'View all gifts', href: '/shop' }}
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
                    {page > 1 && (
                      <Link href={buildHref({ page: String(page - 1) })} className="btn btn-ghost btn-sm">
                        Previous
                      </Link>
                    )}
                    {Array.from({ length: totalPages }).map((_, index) => (
                      <Link
                        key={index}
                        href={buildHref({ page: String(index + 1) })}
                        aria-current={page === index + 1 ? 'page' : undefined}
                        className={cn(
                          'inline-flex h-10 w-10 items-center justify-center rounded-full border text-xs font-medium transition',
                          page === index + 1
                            ? 'border-burgundy bg-burgundy text-cream shadow-soft'
                            : 'border-line bg-paper text-ink-soft hover:border-burgundy hover:text-burgundy',
                        )}
                      >
                        {index + 1}
                      </Link>
                    ))}
                    {page < totalPages && (
                      <Link href={buildHref({ page: String(page + 1) })} className="btn btn-ghost btn-sm">
                        Next
                      </Link>
                    )}
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
