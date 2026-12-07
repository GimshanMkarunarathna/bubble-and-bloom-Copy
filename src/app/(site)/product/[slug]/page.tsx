import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, HeartHandshake, Package, RefreshCcw, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { getPublishedWebsiteImages } from '@/lib/website-images';
import { formatLKR } from '@/lib/money';
import { getCompareAtPrice, getDiscountPercent } from '@/lib/catalog-meta';
import { ProductGallery } from '@/components/shop/ProductGallery';
import { ProductPurchase } from '@/components/shop/ProductPurchase';
import { ProductCard } from '@/components/ui/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug }, select: { name: true, shortDescription: true } });
  if (!product) return { title: 'Gift not found' };
  return {
    title: product.name,
    description: product.shortDescription || undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings, websiteImages] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        options: { orderBy: { sortOrder: 'asc' } },
        category: true,
      },
    }),
    getSettings(),
    getPublishedWebsiteImages(),
  ]);

  if (!product || !product.isActive) notFound();
  const studioNoteImage = websiteImages['product.studioNoteImage'];

  const related = await prisma.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
    include: { images: { orderBy: { sortOrder: 'asc' }, take: 2 }, options: { orderBy: { sortOrder: 'asc' } }, category: true },
    orderBy: { isFeatured: 'desc' },
    take: 3,
  });

  const suggestions =
    related.length >= 3
      ? related
      : [
          ...related,
          ...(await prisma.product.findMany({
            where: {
              isActive: true,
              id: { notIn: [product.id, ...related.map((entry) => entry.id)] },
            },
            include: { images: { orderBy: { sortOrder: 'asc' }, take: 2 }, options: { orderBy: { sortOrder: 'asc' } }, category: true },
            orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
            take: 3 - related.length,
          })),
        ];

  const compareAt = getCompareAtPrice(product.slug, product.price);
  const discountPct = getDiscountPercent(product.slug, product.price);

  return (
    <div>
      <div className="border-b border-line bg-[linear-gradient(180deg,#fff8f0_0%,#fdf1e5_100%)]">
        <div className="container-site flex items-center gap-2 py-4 text-[9px] uppercase tracking-label text-muted">
          <Link href="/" className="hover:text-rose-ink">Home</Link>
          <span className="text-gold">/</span>
          <Link href="/shop" className="hover:text-rose-ink">Shop</Link>
          <span className="hidden text-gold sm:inline">/</span>
          <Link href={`/shop?category=${product.category.slug}`} className="hidden hover:text-rose-ink sm:inline">{product.category.name}</Link>
          <span className="text-gold">/</span>
          <span className="truncate text-ink">{product.name}</span>
        </div>
      </div>

      <section className="container-site py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow mb-4">{product.category.name}</p>
            <h1 className="display text-[clamp(2.3rem,4.8vw,3.9rem)]">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3.5">
              <p className="font-serif text-2xl font-medium tabular-nums sm:text-3xl">{formatLKR(product.price)}</p>
              {compareAt && (
                <p className="text-base tabular-nums text-muted line-through">{formatLKR(compareAt)}</p>
              )}
              {discountPct && product.stock > 0 && (
                <span className="rounded-full bg-rose-ink px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white">
                  Save {discountPct}%
                </span>
              )}
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                  <Check className="h-3.5 w-3.5" /> Ready in studio
                </span>
              ) : (
                <span className="text-xs font-medium text-rose-ink">Sold out</span>
              )}
              {product.isNewArrival && !discountPct && <span className="badge">New arrival</span>}
            </div>
            <p className="mt-5 text-[15px] leading-[1.85] text-muted">{product.shortDescription}</p>

            <ProductPurchase
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                stock: product.stock,
              }}
              options={product.options}
              image={product.images[0]?.url || ''}
            />

            <div className="mt-7 grid grid-cols-2 gap-3 border-y border-line py-5">
              {[
                { icon: Truck, label: 'Island-wide delivery' },
                { icon: Package, label: 'Signature gift wrapping' },
                { icon: HeartHandshake, label: 'Personalisation included' },
                { icon: RefreshCcw, label: 'Studio support, always' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 text-[11px] text-ink-soft">
                  <item.icon className="h-4 w-4 text-gold" strokeWidth={1.3} />
                  {item.label}
                </div>
              ))}
            </div>

            <div className="mt-5 divide-y divide-line border-y border-line">
              <details className="group py-4" open>
                <summary className="flex cursor-pointer list-none items-center justify-between text-[10px] font-medium uppercase tracking-label">
                  The details
                  <span className="text-lg font-light leading-none text-gold transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-[13px] leading-[1.85] text-muted">{product.description}</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[10px] font-medium uppercase tracking-label">
                  Delivery &amp; collection
                  <span className="text-lg font-light leading-none text-gold transition group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
                  <p>We deliver across Sri Lanka. Colombo delivery is typically within 1–2 working days; outstation delivery within 2–4 working days.</p>
                  <p>Complimentary delivery on orders over {formatLKR(settings.freeDeliveryThreshold)}. Otherwise delivery is {formatLKR(settings.deliveryFee)}.</p>
                  <p>For same-day or scheduled delivery, please WhatsApp the studio on {settings.contactPhone}.</p>
                </div>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[10px] font-medium uppercase tracking-label">
                  Care & notes
                  <span className="text-gold transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">
                  Our artificial blooms and keepsakes are designed to last. Keep them away from direct sunlight and
                  humidity. Balloon installations are best displayed indoors and away from sharp edges.
                </p>
              </details>
            </div>

            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hello ${settings.brandName}, I would love to ask about ${product.name}.`)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-label text-rose-ink"
            >
              Ask the studio about this gift →
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper py-16 sm:py-20">
        <div className="container-site">
          <div className="relative overflow-hidden bg-blush/50 px-6 py-10 sm:px-10">
            <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <p className="eyebrow mb-3">The studio note</p>
                <h2 className="font-serif text-[clamp(1.7rem,3vw,2.4rem)]">Every gift leaves us wrapped by hand.</h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                  Your order is finished with tissue, ribbon and a handwritten card. Add a personal message at
                  checkout and we will write it beautifully for you.
                </p>
              </div>
              {studioNoteImage?.url && (
                <div className="relative hidden h-32 w-48 overflow-hidden bg-paper md:block">
                  <Image
                    src={studioNoteImage.url}
                    alt={studioNoteImage.alt || 'A hand-wrapped Bubble & Bloom gift'}
                    fill
                    sizes="192px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {suggestions.length > 0 && (
        <section className="container-site py-16 sm:py-20">
          <SectionHeading
            eyebrow="You may also love"
            title="Beautifully paired"
            action={<Link href="/shop" className="link-underline">View all gifts</Link>}
          />
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {suggestions.map((entry) => (
              <ProductCard key={entry.id} product={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
