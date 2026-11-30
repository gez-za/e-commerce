import { z } from "zod";
import {
  productImageInputSchema,
  productInputSchema,
  productVariantInputSchema,
} from "@/lib/validations/admin";
import type { createClient } from "@/lib/supabase/server";

export const productSaveSchema = z.object({
  product: productInputSchema,
  variants: z
    .array(productVariantInputSchema.extend({ id: z.uuid().optional() }))
    .min(1, "Au moins une variante requise")
    .max(60),
  images: z.array(productImageInputSchema.extend({ id: z.uuid().optional() })).max(12),
});

export type ProductSavePayload = z.infer<typeof productSaveSchema>;

type Db = Awaited<ReturnType<typeof createClient>>;

function productRow(product: ProductSavePayload["product"]) {
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    category_id: product.categoryId,
    collection_id: product.collectionId ?? null,
    price_xaf: product.priceXaf,
    compare_at_price_xaf: product.compareAtPriceXaf ?? null,
    model_url: product.modelUrl ?? null,
    status: product.status,
    is_featured: product.isFeatured,
    is_new: product.isNew,
    is_best_seller: product.isBestSeller,
    material: product.material ?? null,
    care: product.care ?? null,
  };
}

function variantRow(variant: z.infer<typeof productVariantInputSchema>, productId: string) {
  return {
    product_id: productId,
    size: variant.size,
    color_name: variant.colorName,
    color_hex: variant.colorHex ?? null,
    sku: variant.sku,
    price_xaf: variant.priceXaf ?? null,
  };
}

async function createInventory(
  db: Db,
  variantId: string,
  initialStock: number,
  note: string,
): Promise<void> {
  const { error: invError } = await db.from("inventory").insert({
    variant_id: variantId,
    quantity_on_hand: initialStock,
    quantity_reserved: 0,
  });
  if (invError) throw new Error(invError.message);

  if (initialStock > 0) {
    const { error: moveError } = await db.from("stock_movements").insert({
      variant_id: variantId,
      delta_on_hand: initialStock,
      delta_reserved: 0,
      reason: "manual_entry",
      note,
    });
    if (moveError) throw new Error(moveError.message);
  }
}

export async function insertProductCascade(
  db: Db,
  payload: ProductSavePayload,
): Promise<string> {
  const { data: product, error } = await db
    .from("products")
    .insert(productRow(payload.product))
    .select("id")
    .single();
  if (error || !product) throw new Error(error?.message ?? "Produit introuvable");
  const productId = product.id as string;

  for (const variant of payload.variants) {
    const { data: created, error: vError } = await db
      .from("product_variants")
      .insert(variantRow(variant, productId))
      .select("id")
      .single();
    if (vError || !created) {
      throw new Error(vError?.message ?? "Variante invalide");
    }
    await createInventory(db, created.id as string, variant.initialStock, "Création du produit");
  }

  for (const [index, image] of payload.images.entries()) {
    const { error: iError } = await db.from("product_images").insert({
      product_id: productId,
      url: image.url,
      alt: image.alt ?? null,
      position: image.position ?? index,
    });
    if (iError) throw new Error(iError.message);
  }

  return productId;
}

export async function updateProductCascade(
  db: Db,
  productId: string,
  payload: ProductSavePayload,
): Promise<void> {
  const { error: pError } = await db
    .from("products")
    .update(productRow(payload.product))
    .eq("id", productId);
  if (pError) throw new Error(pError.message);

  const { data: existingVariants, error: fetchError } = await db
    .from("product_variants")
    .select("id")
    .eq("product_id", productId);
  if (fetchError) throw new Error(fetchError.message);

  const existingIds = new Set((existingVariants ?? []).map((row) => row.id as string));
  const keptIds = new Set<string>();

  for (const variant of payload.variants) {
    if (variant.id) {
      keptIds.add(variant.id);
      const { error: uError } = await db
        .from("product_variants")
        .update({
          size: variant.size,
          color_name: variant.colorName,
          color_hex: variant.colorHex ?? null,
          sku: variant.sku,
          price_xaf: variant.priceXaf ?? null,
        })
        .eq("id", variant.id)
        .eq("product_id", productId);
      if (uError) throw new Error(uError.message);

      const { data: inv } = await db
        .from("inventory")
        .select("quantity_on_hand")
        .eq("variant_id", variant.id)
        .maybeSingle();
      const current = Number(inv?.quantity_on_hand ?? 0);
      if (current !== variant.initialStock) {
        const { error: rpcError } = await db.rpc("adjust_inventory", {
          p_variant_id: variant.id,
          p_change: variant.initialStock - current,
          p_reason: "adjustment",
          p_note: "Mise à jour de la fiche produit",
        });
        if (rpcError) throw new Error(rpcError.message);
      }
    } else {
      const { data: created, error: vError } = await db
        .from("product_variants")
        .insert(variantRow(variant, productId))
        .select("id")
        .single();
      if (vError || !created) throw new Error(vError?.message ?? "Variante invalide");
      await createInventory(db, created.id as string, variant.initialStock, "Nouvelle variante");
    }
  }

  for (const id of existingIds) {
    if (keptIds.has(id)) continue;
    const { error: dError } = await db
      .from("product_variants")
      .delete()
      .eq("id", id)
      .eq("product_id", productId);
    if (dError) throw new Error(dError.message);
  }

  const keptImageIds = payload.images
    .map((image) => ("id" in image ? image.id : undefined))
    .filter((id): id is string => Boolean(id));

  const { error: delError } = await db
    .from("product_images")
    .delete()
    .eq("product_id", productId)
    .not("id", "in", `(${keptImageIds.map((id) => `"${id}"`).join(",") || '""'})`);
  if (delError) throw new Error(delError.message);

  for (const [index, image] of payload.images.entries()) {
    if (image.id) {
      const { error: iError } = await db
        .from("product_images")
        .update({ url: image.url, alt: image.alt ?? null, position: image.position ?? index })
        .eq("id", image.id)
        .eq("product_id", productId);
      if (iError) throw new Error(iError.message);
    } else {
      const { error: iError } = await db.from("product_images").insert({
        product_id: productId,
        url: image.url,
        alt: image.alt ?? null,
        position: image.position ?? index,
      });
      if (iError) throw new Error(iError.message);
    }
  }
}
