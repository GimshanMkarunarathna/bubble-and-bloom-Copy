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
      <div className="border-b border-line bg-[linear-gradient(180deg,#FFF9F1_0%,#F3DFDC_100%)]">
        <div className="container-site flex items-center gap-2 py-4 text-[10px] font-medium uppercase tracking-label text-muted">
          <Link href="/" className="hover:text-burgundy">Home</Link>
          <span className="text-gold">/</span>
          <Link href="/shop" className="hover:text-burgundy">Shop</Link>
          <span className="hidden text-gold sm:inline">/</span>
          <Link href={`/shop?category=${product.category.slug}`} className="hidden hover:text-burgundy sm:inline">{product.category.name}</Link>
          <span className="text-gold">/</span>
          <span className="truncate text-ink">{product.name}</span>
        </div>
      </div>

      <section className="container-site py-10 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow mb-4">{product.category.name}</p>
            <h1 className="display text-[clamp(2.3rem,4.6vw,3.85rem)] text-ink">{product.name}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-3.5">
              <p className="font-serif text-2xl font-medium tabular-nums text-burgundy sm:text-3xl">{formatLKR(product.price)}</p>
              {compareAt && (
                <p className="text-base tabular-nums text-muted line-through">{formatLKR(compareAt)}</p>
              )}
              {discountPct && product.stock > 0 && (
                <span className="bg-burgundy px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream">
                  Save {discountPct}%
                </span>
              )}
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                  <Check className="h-3.5 w-3.5" /> Ready in studio
                </span>
              ) : (
                <span className="text-xs font-medium text-burgundy">Sold out</span>
              )}
              {product.isNewArrival && !discountPct && (
                <span className="bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-chocolate">
                  New Arrival
                </span>
              )}
            </div>

            {product.shortDescription && (
              <p className="mt-5 text-[15px] leading-[1.85] text-muted">{product.shortDescription}</p>
            )}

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
              categoryName={product.category.name}
            />

            <div className="mt-7 grid grid-cols-2 gap-3 border-y border-line py-5">
              {[
                { icon: Truck, label: 'Island-wide delivery' },
                { icon: Package, label: 'Signature gift wrapping' },
                { icon: HeartHandshake, label: 'Personalisation included' },
                { icon: RefreshCcw, label: 'Colombo studio care' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 text-xs text-ink-soft">
                  <item.icon className="h-4 w-4 text-gold-ink" strokeWidth={1.5} />
                  {item.label}
                </div>
              ))}
            </div>

            <div className="mt-5 divide-y divide-line border-y border-line">
              <details className="group py-4" open>
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-label text-ink">
                  The details
                  <span className="text-lg font-light leading-none text-burgundy transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-sm leading-[1.85] text-muted">{product.description}</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-label text-ink">
                  Delivery &amp; collection
                  <span className="text-lg font-light leading-none text-burgundy transition group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                  <p>We deliver across Sri Lanka. Colombo delivery is typically within 1–2 working days; outstation delivery within 2–4 working days.</p>
                  <p>Complimentary delivery on orders over {formatLKR(settings.freeDeliveryThreshold)}. Otherwise delivery is {formatLKR(settings.deliveryFee)}.</p>
                  <p>For same-day or scheduled delivery, WhatsApp our studio on {settings.contactPhone}.</p>
                </div>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-label text-ink">
                  Care &amp; notes
                  <span className="text-lg font-light leading-none text-burgundy transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Our artificial blooms and keepsakes are designed to last. Keep them away from direct sunlight and humidity. Balloon installations are best displayed indoors and away from sharp edges.
                </p>
              </details>
            </div>

            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hello ${settings.brandName}, I would love to ask about ${product.name}.`)}`}
              target="_blank"
              rel="noreferrer"
              className="link-underline mt-6 inline-flex"
            >
              Ask the studio about this gift →
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper py-16 sm:py-20">
        <div className="container-site">
          <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-blush/55 px-7 py-10 sm:px-12">
            <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <p className="eyebrow mb-3">The Studio Note</p>
                <h2 className="font-serif text-[clamp(1.75rem,3vw,2.5rem)] text-ink">
                  Every gift leaves our table wrapped by hand.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                  Your order is finished with layered tissue, satin ribbon, and a handwritten card. Add your personal message at checkout and our calligrapher will inscribe it cleanly.
                </p>
              </div>
              {studioNoteImage?.url && (
                <div className="relative hidden h-36 w-56 overflow-hidden rounded-2xl border border-gold/35 bg-paper shadow-soft md:block">
                  <Image
                    src={studioNoteImage.url}
                    alt={studioNoteImage.alt || 'A hand-wrapped Bubble & Bloom gift'}
                    fill
                    sizes="224px"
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
            eyebrow="You May Also Love"
            title="Beautifully Paired"
            action={<Link href="/shop" className="link-underline">View all gifts</Link>}
          />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {suggestions.map((entry) => (
              <ProductCard key={entry.id} product={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
