import { createPublicClient } from "@/lib/supabase/public";
import type {
  CatalogFilters,
  CategoryOption,
  CollectionCard,
  Paginated,
  ProductCard,
  ProductDetail,
  ProductImage,
  ProductVariantOption,
} from "@/types/domain";

export const PAGE_SIZE = 12;

const EMBED = `
  category:categories ( id, slug, name ),
  collection:collections ( id, slug, name ),
  images:product_images ( id, url, alt, position ),
  variants:product_variants ( id, size, color_name, color_hex )
`;

type RawCard = {
  id: string;
  slug: string;
  name: string;
  price_xaf: number;
  compare_at_price_xaf: number | null;
  model_url: string | null;
  is_featured: boolean;
  is_new: boolean;
  is_best_seller: boolean;
  category: { id?: string; slug: string; name: string } | null;
  collection: { id?: string; slug: string; name: string } | null;
  images: ProductImage[] | null;
  variants: { id: string; size: string; color_name: string; color_hex: string | null }[] | null;
};

function sanitizeSearch(value: string): string {
  return value.replace(/[(),.:%_]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}

function compareSizes(a: string, b: string): number {
  const na = Number.parseFloat(a.replace(",", "."));
  const nb = Number.parseFloat(b.replace(",", "."));
  if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
  return a.localeCompare(b, "fr");
}

function mapCard(raw: RawCard): ProductCard {
  const images = [...(raw.images ?? [])].sort((a, b) => a.position - b.position);
  const colors = new Map<string, { id: string; name: string; hex: string | null }>();
  for (const variant of raw.variants ?? []) {
    if (!colors.has(variant.color_name)) {
      colors.set(variant.color_name, {
        id: variant.color_name,
        name: variant.color_name,
        hex: variant.color_hex,
      });
    }
  }
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    priceXaf: Number(raw.price_xaf),
    compareAtPriceXaf: raw.compare_at_price_xaf == null ? null : Number(raw.compare_at_price_xaf),
    modelUrl: raw.model_url,
    isNew: Boolean(raw.is_new),
    isFeatured: Boolean(raw.is_featured),
    isBestSeller: Boolean(raw.is_best_seller),
    images,
    colors: [...colors.values()],
    categorySlug: raw.category?.slug ?? null,
    categoryName: raw.category?.name ?? null,
    collectionSlug: raw.collection?.slug ?? null,
    salesCount: 0,
  };
}

export async function getProducts(
  filters: CatalogFilters = {},
): Promise<Paginated<ProductCard>> {
  const supabase = createPublicClient();
  const page = Math.max(1, filters.page ?? 1);
  const innerCategory = Boolean(filters.category);
  const innerCollection = Boolean(filters.collection);
  const innerVariants = Boolean(filters.size || filters.color);

  const select = `
    id, slug, name, price_xaf, compare_at_price_xaf, model_url,
    is_featured, is_new, is_best_seller, sales_count,
    category:categories${innerCategory ? "!inner" : ""} ( id, slug, name ),
    collection:collections${innerCollection ? "!inner" : ""} ( id, slug, name ),
    images:product_images ( id, url, alt, position ),
    variants:product_variants${innerVariants ? "!inner" : ""} ( id, size, color_name, color_hex )
  `;

  let query = supabase
    .from("products")
    .select(select, { count: "exact" })
    .eq("status", "published");

  if (filters.q) {
    const term = sanitizeSearch(filters.q);
    if (term) query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
  }
  if (filters.category) query = query.eq("category.slug", filters.category);
  if (filters.collection) query = query.eq("collection.slug", filters.collection);
  if (filters.size) query = query.eq("variants.size", filters.size);
  if (filters.color) query = query.eq("variants.color_name", filters.color);
  if (typeof filters.min === "number") query = query.gte("price_xaf", filters.min);
  if (typeof filters.max === "number") query = query.lte("price_xaf", filters.max);
  if (filters.flag === "featured") query = query.eq("is_featured", true);
  if (filters.flag === "new") query = query.eq("is_new", true);
  if (filters.flag === "best") query = query.eq("is_best_seller", true);

  const sort = filters.sort ?? "featured";
  if (sort === "newest") {
    query = query.order("created_at", { ascending: false });
  } else if (sort === "price-asc") {
    query = query.order("price_xaf", { ascending: true });
  } else if (sort === "price-desc") {
    query = query.order("price_xaf", { ascending: false });
  } else if (sort === "popular") {
    query = query
      .order("sales_count", { ascending: false })
      .order("created_at", { ascending: false });
  } else {
    query = query
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });
  }

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, count } = await query;
  const items = (data ?? []).map((row) => {
    const card = mapCard(row as unknown as RawCard);
    card.salesCount = Number((row as { sales_count?: number }).sales_count ?? 0);
    return card;
  });

  const total = count ?? items.length;
  return {
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id, slug, name, description, price_xaf, compare_at_price_xaf, model_url,
      is_featured, is_new, is_best_seller, sales_count, material, care,
      category_id, collection_id, created_at,
      category:categories ( id, slug, name ),
      collection:collections ( id, slug, name ),
      images:product_images ( id, url, alt, position ),
      variants:product_variants (
        id, size, color_name, color_hex, sku, price_xaf,
        inventory ( quantity_on_hand, quantity_reserved, low_stock_threshold )
      )
    `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;

  type RawDetail = {
    id: string;
    slug: string;
    name: string;
    price_xaf: number;
    compare_at_price_xaf: number | null;
    model_url: string | null;
    is_featured: boolean;
    is_new: boolean;
    is_best_seller: boolean;
    sales_count: number;
    description: string;
    material: string | null;
    care: string | null;
    category_id: string;
    collection_id: string | null;
    created_at: string;
    category: { id?: string; slug: string; name: string } | null;
    collection: { id?: string; slug: string; name: string } | null;
    images: ProductImage[] | null;
    variants: {
      id: string;
      size: string;
      color_name: string;
      color_hex: string | null;
      sku: string;
      price_xaf: number | null;
      inventory: {
        quantity_on_hand: number;
        quantity_reserved: number;
        low_stock_threshold: number;
      } | null;
    }[] | null;
  };

  const raw = data as unknown as RawDetail;

  const card = mapCard(raw);
  card.salesCount = Number(raw.sales_count ?? 0);

  const variants: ProductVariantOption[] = (raw.variants ?? [])
    .map((variant) => {
      const onHand = variant.inventory?.quantity_on_hand ?? 0;
      const reserved = variant.inventory?.quantity_reserved ?? 0;
      return {
        id: variant.id,
        size: variant.size,
        colorName: variant.color_name,
        colorHex: variant.color_hex,
        sku: variant.sku,
        priceXaf: variant.price_xaf == null ? null : Number(variant.price_xaf),
        available: Math.max(0, onHand - reserved),
      };
    })
    .sort(
      (a, b) => compareSizes(a.size, b.size) || a.colorName.localeCompare(b.colorName, "fr"),
    );

  return {
    ...card,
    description: raw.description,
    material: raw.material,
    care: raw.care,
    collectionId: raw.collection_id,
    collectionName: raw.collection?.name ?? null,
    categoryId: raw.category_id,
    variants,
    createdAt: raw.created_at,
  };
}

export async function getRelatedProducts(product: ProductDetail, limit = 4): Promise<ProductCard[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("products")
    .select(`id, slug, name, price_xaf, compare_at_price_xaf, model_url, is_featured, is_new, is_best_seller, sales_count, ${EMBED}`)
    .eq("status", "published")
    .eq("category_id", product.categoryId)
    .neq("id", product.id)
    .order("sales_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((row) => {
    const card = mapCard(row as unknown as RawCard);
    card.salesCount = Number((row as { sales_count?: number }).sales_count ?? 0);
    return card;
  });
}

export async function getFilterOptions(): Promise<{
  categories: CategoryOption[];
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  minPrice: number;
  maxPrice: number;
}> {
  const supabase = createPublicClient();

  const [categoriesRes, variantsRes, boundsRes] = await Promise.all([
    supabase.from("categories").select("id, slug, name").order("position"),
    supabase
      .from("product_variants")
      .select("size, color_name, color_hex, products!inner ( status )")
      .eq("products.status", "published"),
    supabase
      .from("products")
      .select("price_xaf")
      .eq("status", "published")
      .order("price_xaf", { ascending: true }),
  ]);

  const sizes = new Set<string>();
  const colors = new Map<string, { name: string; hex: string | null }>();
  for (const row of variantsRes.data ?? []) {
    const raw = row as { size: string; color_name: string; color_hex: string | null };
    sizes.add(raw.size);
    if (!colors.has(raw.color_name)) {
      colors.set(raw.color_name, { name: raw.color_name, hex: raw.color_hex });
    }
  }

  const prices = (boundsRes.data ?? []).map((row) =>
    Number((row as { price_xaf: number }).price_xaf),
  );

  return {
    categories: (categoriesRes.data ?? []) as CategoryOption[],
    sizes: [...sizes].sort(compareSizes),
    colors: [...colors.values()].sort((a, b) => a.name.localeCompare(b.name, "fr")),
    minPrice: prices.length > 0 ? Math.floor(prices[0] / 1000) * 1000 : 0,
    maxPrice: prices.length > 0 ? Math.ceil(prices[prices.length - 1] / 1000) * 1000 : 100000,
  };
}

type RawCollection = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  status: "draft" | "published";
  is_featured: boolean;
};

function mapCollection(row: RawCollection): CollectionCard {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    coverImageUrl: row.cover_image_url,
    status: row.status,
    isFeatured: row.is_featured,
  };
}

export async function getCollections(onlyPublished = true): Promise<CollectionCard[]> {
  const supabase = createPublicClient();
  let query = supabase
    .from("collections")
    .select("id, slug, name, description, cover_image_url, status, is_featured")
    .order("position", { ascending: true });
  if (onlyPublished) query = query.eq("status", "published");
  const { data } = await query;
  return ((data ?? []) as unknown as RawCollection[]).map(mapCollection);
}

export async function getCollectionBySlug(slug: string): Promise<CollectionCard | null> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("collections")
    .select("id, slug, name, description, cover_image_url, status, is_featured")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  return mapCollection(data as unknown as RawCollection);
}

export async function getCategories(): Promise<CategoryOption[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("categories")
    .select("id, slug, name")
    .order("position", { ascending: true });
  return (data ?? []) as CategoryOption[];
}
