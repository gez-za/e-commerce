import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/panier", "/commande"],
      },
    ],
    sitemap: "https://ngoa-footwear.cm/sitemap.xml",
  };
}
