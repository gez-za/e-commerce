import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm, type ProductEditData } from "@/components/admin/product-form";
import { getCollections } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Modifier | Administration" };

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const [productRes, categoriesRes, collections] = await Promise.all([
    supabase
      .from("products")
      .select(
        `id, name, slug, description, price_xaf, compare_at_price_xaf, model_url,
         status, is_featured, is_new, is_best_seller, material, care,
         category_id, collection_id,
         product_variants(id, size, color_name, color_hex, sku, price_xaf, inventory(quantity_on_hand)),
         product_images(id, url, alt, position)`,
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("categories").select("id, slug, name").order("position"),
    getCollections(false),
  ]);
  const product = productRes.data;

  if (!product) notFound();

  const raw = product as unknown as {
    id: string;
    name: string;
    slug: string;
    description: string;
    price_xaf: number;
    compare_at_price_xaf: number | null;
    model_url: string | null;
    status: "draft" | "published";
    is_featured: boolean;
    is_new: boolean;
    is_best_seller: boolean;
    material: string | null;
    care: string | null;
    category_id: string;
    collection_id: string | null;
    product_variants: {
      id: string;
      size: string;
      color_name: string;
      color_hex: string | null;
      sku: string;
      price_xaf: number | null;
      inventory: { quantity_on_hand: number } | null;
    }[];
    product_images: { id: string; url: string; alt: string | null; position: number }[];
  };

  const editData: ProductEditData = {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    categoryId: raw.category_id,
    collectionId: raw.collection_id,
    priceXaf: Number(raw.price_xaf),
    compareAtPriceXaf: raw.compare_at_price_xaf == null ? null : Number(raw.compare_at_price_xaf),
    modelUrl: raw.model_url,
    status: raw.status,
    isFeatured: Boolean(raw.is_featured),
    isNew: Boolean(raw.is_new),
    isBestSeller: Boolean(raw.is_best_seller),
    material: raw.material,
    care: raw.care,
    variants: (raw.product_variants ?? []).map((variant) => ({
      id: variant.id,
      size: variant.size,
      colorName: variant.color_name,
      colorHex: variant.color_hex,
      sku: variant.sku,
      priceXaf: variant.price_xaf == null ? null : Number(variant.price_xaf),
      initialStock: variant.inventory?.quantity_on_hand ?? 0,
    })),
    images: raw.product_images ?? [],
  };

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
      product={editData}
      modelOptions={modelOptions}
    />
  );
}
