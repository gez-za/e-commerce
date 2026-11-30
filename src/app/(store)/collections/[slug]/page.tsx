import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/product-card";
import { getCollectionBySlug, getProducts } from "@/lib/queries/catalog";
import { truncate } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Collection introuvable | NGOÀ FOOTWEAR" };
  return {
    title: `Collection ${collection.name} | NGOÀ FOOTWEAR`,
    description: collection.description
      ? truncate(collection.description, 160)
      : `Découvrez la collection ${collection.name} de NGOÀ FOOTWEAR.`,
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection || collection.status !== "published") notFound();

  const { items, total } = await getProducts({ collection: slug, page: 1 });

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10 md:py-20">
      <nav aria-label="Fil d'ariane" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
        <Link href="/collections" className="hover:text-black">
          Collections
        </Link>
        <span className="mx-2 text-grey-soft">/</span>
        <span className="text-black">{collection.name}</span>
      </nav>

      <header className="mt-6 border-b border-line pb-8 md:pb-12">
        <h1 className="font-display text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.96]">
          {collection.name}
        </h1>
        {collection.description && (
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-grey">
            {collection.description}
          </p>
        )}
        <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {total} {total > 1 ? "produits" : "produit"}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="mt-16 border border-line px-6 py-20 text-center">
          <p className="font-display text-[28px]">Cette collection se prépare.</p>
          <Link href="/shop" className="btn btn-dark mt-8">
            Parcourir la boutique
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {items.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
