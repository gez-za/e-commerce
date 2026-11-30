import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { Pagination } from "@/components/shop/pagination";
import { ActiveFilterChips, ShopFilters } from "@/components/shop/shop-filters";
import { getFilterOptions, getProducts } from "@/lib/queries/catalog";
import type { CatalogFilters, ProductCard as ProductCardData } from "@/types/domain";

export const metadata: Metadata = {
  title: "Boutique | NGOÀ FOOTWEAR",
  description:
    "Découvrez toutes les sneakers NGOÀ FOOTWEAR : classiques, éditions limitées, nouveautés et meilleures ventes. Livraison partout au Cameroun.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  const resolved = Array.isArray(value) ? value[0] : value;
  return resolved && resolved.trim() !== "" ? resolved.trim() : undefined;
}

const VALID_SORTS = new Set(["featured", "newest", "popular", "price-asc", "price-desc"]);

function parsePrice(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const q = first(sp.q);
  const category = first(sp.category);
  const size = first(sp.size);
  const color = first(sp.color);
  const min = parsePrice(first(sp.min));
  const max = parsePrice(first(sp.max));
  const rawSort = first(sp.sort);
  const sort = rawSort && VALID_SORTS.has(rawSort) ? (rawSort as CatalogFilters["sort"]) : undefined;
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);

  const filters: CatalogFilters = { q, category, size, color, min, max, sort, page };

  const [products, options] = await Promise.all([getProducts(filters), getFilterOptions()]);

  const urlParams = new URLSearchParams();
  if (q) urlParams.set("q", q);
  if (category) urlParams.set("category", category);
  if (size) urlParams.set("size", size);
  if (color) urlParams.set("color", color);
  if (min !== undefined) urlParams.set("min", String(min));
  if (max !== undefined) urlParams.set("max", String(max));
  if (sort) urlParams.set("sort", sort);
  if (page > 1) urlParams.set("page", String(page));

  const categoryName = options.categories.find((item) => item.slug === category)?.name ?? null;
  const title = categoryName ?? (q ? `Résultats pour « ${q} »` : "Toutes les sneakers");

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10 md:px-10 md:py-16">
      <header className="mb-10 border-b border-line pb-8 md:mb-14">
        <p className="eyebrow">Boutique</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.98]">
          {title}
        </h1>
        <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {products.total} {products.total > 1 ? "produits" : "produit"}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
        <ShopFilters
          categories={options.categories}
          sizes={options.sizes}
          colors={options.colors}
          minPrice={options.minPrice}
          maxPrice={options.maxPrice}
        />

        <div>
          <ActiveFilterChips searchParams={urlParams.toString()} />

          {products.items.length === 0 ? (
            <div className="border border-line px-6 py-16 text-center md:py-24">
              <p className="font-display text-[28px] leading-tight md:text-[36px]">
                Aucune paire ne correspond à ces critères.
              </p>
              <p className="mx-auto mt-4 max-w-md text-[15px] text-grey">
                Élargissez la recherche ou découvrez l’ensemble de la collection.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/shop" className="btn btn-dark">
                  Voir toute la boutique
                </Link>
                <Link href="/collections" className="btn btn-outline">
                  Parcourir les collections
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
                {products.items.map((product: ProductCardData) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination page={products.page} pageCount={products.pageCount} params={urlParams.toString()} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
