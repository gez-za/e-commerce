import type { Metadata } from "next";
import { BrandStory } from "@/components/homepage/brand-story";
import { FeaturedCollection } from "@/components/homepage/featured-collection";
import { Hero } from "@/components/homepage/hero";
import { NewsletterSection } from "@/components/homepage/newsletter-section";
import { ProductRail } from "@/components/homepage/product-rail";
import { Story3D } from "@/components/homepage/story-3d";
import { getProducts } from "@/lib/queries/catalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "NGOÀ FOOTWEAR | Sneakers premium au Cameroun",
  description:
    "Sneakers premium, éditions limitées et séries numérotées. Livraison dans tout le Cameroun, paiement à la livraison.",
};

export default async function HomePage() {
  const featured = await getProducts({ flag: "featured", sort: "featured" });

  const heroProduct =
    featured.items.find((item) => item.modelUrl && item.images.length > 0) ??
    featured.items[0] ??
    null;
  const storyModel =
    heroProduct?.modelUrl ??
    featured.items.find((item) => item.modelUrl)?.modelUrl ??
    null;
  const storyImage = heroProduct?.images[0] ?? null;

  return (
    <>
      <Hero />
      <FeaturedCollection />
      <Story3D
        modelUrl={storyModel}
        imageUrl={storyImage?.url ?? null}
        imageAlt={storyImage?.alt ?? undefined}
      />
      <ProductRail
        flag="new"
        eyebrow="Tout juste arrivés"
        title="Nouveautés"
        href="/shop?sort=newest"
        linkLabel="Voir les nouveautés"
      />
      <ProductRail
        flag="best"
        eyebrow="Les plus convoitées"
        title="Meilleures ventes"
        href="/shop?sort=popular"
        linkLabel="Voir le classement"
        className="border-t border-line"
      />
      <BrandStory />
      <NewsletterSection />
    </>
  );
}
