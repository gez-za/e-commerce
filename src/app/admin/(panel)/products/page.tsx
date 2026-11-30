import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatXAF } from "@/lib/utils";

export const metadata: Metadata = { title: "Produits | Administration" };

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  price_xaf: number;
  status: "draft" | "published";
  is_featured: boolean;
  is_new: boolean;
  is_best_seller: boolean;
  created_at: string;
  categories: { name: string } | null;
  product_variants: { inventory: { quantity_on_hand: number; quantity_reserved: number } | null }[] | null;
};

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AdminProductsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select(
      `id, name, slug, price_xaf, status, is_featured, is_new, is_best_seller, created_at,
       categories(name),
       product_variants(inventory(quantity_on_hand, quantity_reserved))`,
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (q) query = query.ilike("name", `%${q}%`);

  const { data, error } = await query;
  if (error) {
    return (
      <div className="border border-line bg-white p-8">
        <p className="font-display text-[24px]">Erreur de chargement.</p>
        <p className="mt-2 text-[14px] text-grey">{error.message}</p>
      </div>
    );
  }

  const products = (data ?? []) as unknown as ProductRow[];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="mt-2 font-display text-[36px] leading-none">Produits</h1>
        </div>
        <Link href="/admin/products/new" className="btn btn-dark btn-sm">
          Nouveau produit
        </Link>
      </header>

      <form className="max-w-sm" action="/admin/products">
        <label htmlFor="product-q" className="field-label">
          Rechercher
        </label>
        <input
          id="product-q"
          name="q"
          type="search"
          defaultValue={q ?? ""}
          placeholder="Nom du produit"
          className="field h-11 text-sm"
        />
      </form>

      <div className="overflow-x-auto border border-line bg-white">
        {products.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-[24px]">Aucun produit.</p>
            <Link href="/admin/products/new" className="btn btn-dark btn-sm mt-6">
              Créer le premier produit
            </Link>
          </div>
        ) : (
          <table className="w-full min-w-[820px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-black bg-white">
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Produit
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Catégorie
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Prix
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Stock
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Statut
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Badges
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stock = (product.product_variants ?? []).reduce((sum, variant) => {
                  const inv = variant.inventory;
                  if (!inv) return sum;
                  return sum + Math.max(0, inv.quantity_on_hand - inv.quantity_reserved);
                }, 0);

                return (
                  <tr key={product.id} className="border-b border-line last:border-0 hover:bg-accent/5">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="font-semibold hover:text-accent-deep"
                      >
                        {product.name}
                      </Link>
                      <span className="mt-0.5 block font-mono text-[12px] text-grey">
                        /{product.slug}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-grey">{product.categories?.name ?? "—"}</td>
                    <td className="px-5 py-4 font-semibold">{formatXAF(product.price_xaf)}</td>
                    <td className="px-5 py-4">
                      <span
                        className={
                          stock <= 0
                            ? "font-semibold text-accent-deep"
                            : stock <= 5
                              ? "font-semibold text-accent-deep"
                              : ""
                        }
                      >
                        {stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={
                          product.status === "published"
                            ? "bg-black px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                            : "border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-grey"
                        }
                      >
                        {product.status === "published" ? "Publié" : "Brouillon"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {product.is_featured && (
                          <span className="border border-line px-2 py-0.5 text-[10px] font-semibold uppercase">
                            Vedette
                          </span>
                        )}
                        {product.is_new && (
                          <span className="border border-line px-2 py-0.5 text-[10px] font-semibold uppercase">
                            Nouveau
                          </span>
                        )}
                        {product.is_best_seller && (
                          <span className="border border-line px-2 py-0.5 text-[10px] font-semibold uppercase">
                            Top
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
