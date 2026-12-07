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
  const headerBannerAlt = category ? category.name : websiteImages['shop.defaultBanner']?.alt || 'Curated luxury gift hampers and floating balloons';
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
      <div className="border border-line bg-paper p-5">
        <h2 className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Collections</h2>
        <ul className="mt-3">
          <li>
            <Link
              href={buildHref({ category: null, page: null })}
              className={cn(
                'flex items-center justify-between border-b border-line/60 py-2.5 text-[13px] transition',
                !categorySlug ? '-ml-3 border-l-2 border-gold pl-3 font-medium text-rose-ink' : 'text-ink-soft hover:text-ink',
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
                  'flex items-center justify-between border-b border-line/60 py-2.5 text-[13px] transition',
                  categorySlug === entry.slug ? '-ml-3 border-l-2 border-gold pl-3 font-medium text-rose-ink' : 'text-ink-soft hover:text-ink',
                )}
              >
                <span>{entry.name}</span>
                <span className="text-[10px] text-muted">{entry._count?.products ?? ''}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="border border-line bg-paper p-5">
        <h2 className="text-[9px] font-medium uppercase tracking-label text-gold-ink">Price</h2>
        <ul className="mt-3">
          {priceRanges.map((entry) => (
            <li key={entry.key}>
              <Link
                href={buildHref({ price: priceKey === entry.key ? null : entry.key, page: null })}
                className={cn(
                  'flex items-center justify-between border-b border-line/60 py-2.5 text-[13px] transition',
                  priceKey === entry.key ? '-ml-3 border-l-2 border-gold pl-3 font-medium text-rose-ink' : 'text-ink-soft hover:text-ink',
                )}
              >
                {entry.label}
                {priceKey === entry.key && <X className="h-3 w-3" />}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative overflow-hidden border border-gold/30 bg-blush/45 p-5">
        {sidebarCardImage?.url && (
          <div className="relative mb-3 aspect-[5/3] overflow-hidden border border-gold/25 bg-paper">
            <Image src={sidebarCardImage.url} alt={sidebarCardImage.alt || 'Bubble & Bloom studio'} fill sizes="210px" className="object-cover" />
          </div>
        )}
        <Gift className="h-5 w-5 text-gold" strokeWidth={1.3} />
        <p className="mt-3 font-serif text-xl leading-snug">Need a little help?</p>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          Tell us the occasion and we will curate a shortlist for you.
        </p>
        <Link href="/contact" className="link-underline mt-4 inline-block">
          Ask the studio
        </Link>
      </div>
    </>
  );

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,#fff8f0_0%,#fdf1e5_100%)] pb-10 pt-10 sm:pb-14 sm:pt-14">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-pink/20 blur-3xl" />
        <div className="container-site relative">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[9px] uppercase tracking-label text-muted">
            <Link href="/" className="hover:text-rose-ink">Home</Link>
            <span className="text-gold">/</span>
            <span className="text-ink">Shop</span>
            {category && (
              <>
                <span className="text-gold">/</span>
                <span className="text-ink">{category.name}</span>
              </>
            )}
          </nav>
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow mb-4">{category ? 'The collection' : seasonal ? 'The Christmas edit' : 'The gift edit'}</p>
              <h1 className="display text-[clamp(2.5rem,5.6vw,4.6rem)]">
                {category ? category.name : q ? `For “${q}”` : 'Beautifully considered'}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                {category?.description ||
                  'Sculptural balloons, keepsake boxes, seasonal blooms and thoughtful details — curated for the moments worth marking.'}
              </p>
              {seasonal && (
                <p className="mt-5 inline-flex items-center gap-2 border border-gold/35 bg-paper/70 px-3.5 py-2 text-[9px] uppercase tracking-label text-ink-soft">
                  <Snowflake className="h-3 w-3 text-gold" strokeWidth={1.4} /> Complimentary gift wrapping · Order by 18 December
                </p>
              )}
            </div>
            {headerBannerUrl && (
              <div className="relative hidden h-36 w-56 overflow-hidden rounded-t-[90px] border border-gold/30 bg-blush p-1.5 sm:block">
                <div className="relative h-full w-full overflow-hidden rounded-t-[84px]">
                  <Image src={headerBannerUrl} alt={headerBannerAlt} fill sizes="224px" className="object-cover" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-site py-8 sm:py-10">
        <Suspense fallback={<div className="h-14 border-y border-line" />}>
          <ShopControls total={total} categoryCount={visibleCategories.length} />
        </Suspense>

        <div className="mt-7 grid gap-8 lg:grid-cols-[210px_1fr] lg:gap-10">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <details className="group border border-line bg-paper lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[10px] font-medium uppercase tracking-label text-ink [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-gold-ink" strokeWidth={1.5} />
                  Filter gifts
                </span>
                <ChevronDown className="h-4 w-4 text-muted transition group-open:rotate-180" strokeWidth={1.5} />
              </summary>
              <div className="space-y-4 border-t border-line p-4">{filterContent}</div>
            </details>
            <div className="hidden space-y-4 lg:block">{filterContent}</div>
          </aside>

          <div>
            {isFiltered && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="text-[9px] uppercase tracking-label text-muted">Filters</span>
                {q && (
                  <Link href={buildHref({ q: null })} className="badge gap-1.5">
                    “{q}” <X className="h-3 w-3" />
                  </Link>
                )}
                {category && (
                  <Link href={buildHref({ category: null })} className="badge gap-1.5">
                    {category.name} <X className="h-3 w-3" />
                  </Link>
                )}
                {range && (
                  <Link href={buildHref({ price: null })} className="badge gap-1.5">
                    {range.label} <X className="h-3 w-3" />
                  </Link>
                )}
                <Link href="/shop" className="ml-1 text-[9px] uppercase tracking-label text-rose-ink underline underline-offset-4">
                  Clear all
                </Link>
              </div>
            )}

            {products.length === 0 ? (
              <EmptyState
                icon={<Gift className="h-8 w-8" />}
                title="Nothing here just yet"
                description="We could not find a gift matching those filters. Try another collection or let our studio help."
                action={{ label: 'View all gifts', href: '/shop' }}
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-1.5">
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
                          'inline-flex h-9 w-9 items-center justify-center border text-[11px]',
                          page === index + 1
                            ? 'border-ink bg-ink text-white'
                            : 'border-line text-ink-soft hover:border-ink',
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
