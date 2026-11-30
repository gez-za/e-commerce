import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/product-card";
import { ProductView } from "@/components/products/product-view";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries/catalog";
import { getStoreSettings } from "@/lib/queries/store";
import { resolveImageUrl, truncate } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produit introuvable | NGOÀ FOOTWEAR" };

  const image = resolveImageUrl(product.images[0]?.url ?? null, "product-images");

  return {
    title: `${product.name} | NGOÀ FOOTWEAR`,
    description: truncate(product.description, 160),
    openGraph: {
      title: product.name,
      description: truncate(product.description, 160),
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, settings] = await Promise.all([
    getRelatedProducts(product, 4),
    getStoreSettings(),
  ]);

  return (
    <>
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <ProductView
          product={product}
          deliveryInfo={settings.deliveryInfo}
          returnPolicy={settings.returnPolicy}
        />
      </div>

      {related.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">À compléter</p>
                <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.2rem)] leading-none">
                  Vous aimerez aussi
                </h2>
              </div>
              <Link href="/shop" className="link-underline btn btn-ghost">
                Toute la boutique
                <ArrowRightIcon />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {related.map((item, index) => (
                <ProductCard key={item.id} product={item} priority={index < 2} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
