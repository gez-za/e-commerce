import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { getCollections } from "@/lib/queries/catalog";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://ngoa-footwear.cm";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/boutique`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/collections`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/a-propos`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/informations`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/suivi-commande`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/panier`, changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const supabase = createPublicClient();

    const [products, collections] = await Promise.all([
      supabase
        .from("products")
        .select("slug, updated_at")
        .eq("status", "published")
        .order("updated_at", { ascending: false })
        .limit(500),
      getCollections(),
    ]);

    const productRoutes: MetadataRoute.Sitemap = (products.data ?? []).map((product) => ({
      url: `${base}/produits/${product.slug}`,
      lastModified: new Date(product.updated_at),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const collectionRoutes: MetadataRoute.Sitemap = collections.map((collection) => ({
      url: `${base}/collections/${collection.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...productRoutes, ...collectionRoutes];
  } catch {
    return staticRoutes;
  }
}
