import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

export type CollectionMood = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  _count?: { products: number };
};

export function CollectionMoodsStrip({ categories }: { categories: CollectionMood[] }) {
  return (
    <section id="collections" className="container-site py-20 sm:py-24">
      <SectionHeading
        eyebrow="Curated Gift Worlds"
        title={
          <>
            Eight Moods. <em className="italic text-wine">Timeless Gifting.</em>
          </>
        }
        description="From weightless confetti balloon bouquets to velvet-ribbon hampers, every piece is styled in small batches for the moments worth marking."
        action={
          <Link href="/shop" className="link-underline">
            Explore all collections <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {categories.map((category, index) => (
          <Reveal key={category.id} variant="zoom" delay={(index % 4) * 75}>
            <Link
              href={`/shop?category=${category.slug}`}
              className="sheen-hover group relative block overflow-hidden rounded-t-[160px] rounded-b-2xl border border-line bg-blush p-2 shadow-soft transition-all duration-500 hover:-translate-y-2 hover:border-gold hover:shadow-lift"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[152px] rounded-b-xl bg-blush">
                {category.image && (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.07]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-chocolate/90 via-burgundy/25 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
                    {String(index + 1).padStart(2, '0')}
                    {category._count?.products ? ` · ${category._count.products} curated` : ''}
                  </p>
                  <div className="mt-1.5 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl font-medium leading-tight text-cream sm:text-2xl">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="mt-1 hidden text-xs text-cream/75 sm:line-clamp-1 sm:block">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/55 bg-chocolate/50 text-cream backdrop-blur-md transition duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-chocolate">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
