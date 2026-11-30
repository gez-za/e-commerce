import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { getCollections } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nouveau produit | Administration" };

export default async function NewProductPage() {
  const supabase = await createClient();

  const [categoriesRes, collections] = await Promise.all([
    supabase.from("categories").select("id, slug, name").order("position"),
    getCollections(false),
  ]);

  const categories = (categoriesRes.data ?? []) as {
    id: string;
    slug: string;
    name: string;
  }[];

  const modelOptions = [
    "/models/sneaker.glb",
    ...Array.from({ length: 12 }, (_, index) => `/models/colorway-${String(index + 1).padStart(2, "0")}.glb`),
  ];

  return (
    <ProductForm
      categories={categories}
      collections={collections}
      modelOptions={modelOptions}
    />
  );
}
