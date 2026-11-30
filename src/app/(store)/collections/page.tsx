import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getCollections } from "@/lib/queries/catalog";
import { resolveImageUrl } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Collections | NGOÀ FOOTWEAR",
  description:
    "Les collections NGOÀ FOOTWEAR : classiques intemporels, séries limitées et éditions saisonnières.",
};

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10 md:py-20">
      <header className="border-b border-line pb-8 md:pb-12">
        <p className="eyebrow">Explorer</p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.96]">
          Collections
        </h1>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-grey">
          Des lignes pensées par capsules : les essentiels qui restent, les séries
          courtes qui passent.
        </p>
      </header>

      {collections.length === 0 ? (
        <div className="mt-16 border border-line px-6 py-20 text-center">
          <p className="font-display text-[28px]">Les collections arrivent bientôt.</p>
          <Link href="/shop" className="btn btn-dark mt-8">
            Voir la boutique
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection, index) => {
            const src = resolveImageUrl(collection.coverImageUrl, "product-images");
            return (
              <Reveal key={collection.id} delay={Math.min(index * 0.08, 0.32)}>
                <Link href={`/collections/${collection.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden border border-line bg-white">
                    {src && (
                      <Image
                        src={src}
                        alt={collection.name}
                        fill
                        priority={index < 3}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                      />
                    )}
                    {!src && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="font-display text-[72px] text-grey-soft">
                          {collection.name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-[26px] leading-none transition-colors group-hover:text-accent-deep">
                        {collection.name}
                      </h2>
                      {collection.description && (
                        <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-grey">
                          {collection.description}
                        </p>
                      )}
                    </div>
                    <span className="mt-1 text-accent transition-transform duration-300 group-hover:translate-x-1">
                      <ArrowRightIcon />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
