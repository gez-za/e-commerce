"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useTransition, useState, type FormEvent } from "react";
import { ChevronDownIcon, CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { CategoryOption } from "@/types/domain";

type Props = {
  categories: CategoryOption[];
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  minPrice: number;
  maxPrice: number;
};

const SORT_OPTIONS = [
  { value: "featured", label: "En vedette" },
  { value: "newest", label: "Nouveautés" },
  { value: "popular", label: "Meilleures ventes" },
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
];

const FILTER_KEYS = ["q", "category", "size", "color", "min", "max", "sort"];

export function ShopFilters({ categories, sizes, colors, minPrice, maxPrice }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [minInput, setMinInput] = useState(searchParams.get("min") ?? "");
  const [maxInput, setMaxInput] = useState(searchParams.get("max") ?? "");

  const active = (key: string) => searchParams.get(key);

  const apply = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      }
      if (!("page" in patch)) params.delete("page");
      const qs = params.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [router, pathname, searchParams],
  );

  const activeCount = FILTER_KEYS.filter((key) => {
    const value = active(key);
    return value && !(key === "sort" && value === "featured");
  }).length;

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    apply({ q: q.trim() || null });
  }

  function handlePrice(event: FormEvent) {
    event.preventDefault();
    const min = Number.parseInt(minInput, 10);
    const max = Number.parseInt(maxInput, 10);
    apply({
      min: Number.isFinite(min) && min >= 0 ? String(min) : null,
      max: Number.isFinite(max) && max > 0 ? String(max) : null,
    });
  }

  function clearAll() {
    setQ("");
    setMinInput("");
    setMaxInput("");
    const params = new URLSearchParams();
    const sort = active("sort");
    if (sort && sort !== "featured") params.set("sort", sort);
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="btn btn-outline btn-sm mb-6 w-full lg:hidden"
      >
        {open ? "Masquer les filtres" : `Filtres${activeCount > 0 ? ` (${activeCount})` : ""}`}
      </button>

      <aside
        className={cn(
          "flex flex-col gap-9 lg:sticky lg:top-28 lg:block lg:self-start",
          open ? "block" : "hidden",
        )}
        aria-label="Filtres de la boutique"
      >
        <form onSubmit={handleSearch} className="relative">
          <label htmlFor="shop-search" className="field-label">
            Recherche
          </label>
          <input
            id="shop-search"
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Sneaker, coloris..."
            className="field h-11 pr-10 text-sm"
          />
          <button
            type="submit"
            aria-label="Lancer la recherche"
            className="absolute right-3 bottom-3.5 text-grey transition-colors hover:text-black"
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <path d="M6.5 11a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm6 1-5-5" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </form>

        <div>
          <p className="field-label">Catégories</p>
          <ul className="space-y-2.5">
            <li>
              <button
                type="button"
                onClick={() => apply({ category: null })}
                className={cn(
                  "text-[14px] transition-colors",
                  !active("category") ? "font-semibold text-black" : "text-grey hover:text-black",
                )}
              >
                Toutes
              </button>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <button
                  type="button"
                  onClick={() =>
                    apply({ category: active("category") === category.slug ? null : category.slug })
                  }
                  className={cn(
                    "text-[14px] transition-colors",
                    active("category") === category.slug
                      ? "font-semibold text-black"
                      : "text-grey hover:text-black",
                  )}
                >
                  {category.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {sizes.length > 0 && (
          <div>
            <p className="field-label">Tailles</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => {
                const selected = active("size") === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => apply({ size: selected ? null : size })}
                    aria-pressed={selected}
                    className={cn(
                      "min-w-10 border px-2.5 py-1.5 text-[12px] font-semibold transition-colors",
                      selected
                        ? "border-black bg-black text-white"
                        : "border-line text-black hover:border-black",
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {colors.length > 0 && (
          <div>
            <p className="field-label">Coloris</p>
            <div className="flex flex-wrap gap-3">
              {colors.map((color) => {
                const selected = active("color") === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => apply({ color: selected ? null : color.name })}
                    aria-pressed={selected}
                    title={color.name}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all",
                      selected ? "border-accent" : "border-line hover:border-grey-soft",
                    )}
                  >
                    <span
                      className="block h-6 w-6 rounded-full border border-line"
                      style={{ backgroundColor: color.hex ?? "#d9d9d9" }}
                    />
                    <span className="sr-only">{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <form onSubmit={handlePrice}>
          <p className="field-label">Prix (FCFA)</p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              placeholder={String(minPrice)}
              aria-label="Prix minimum"
              className="field h-11 min-w-0 text-sm"
            />
            <span className="text-grey">à</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              placeholder={String(maxPrice)}
              aria-label="Prix maximum"
              className="field h-11 min-w-0 text-sm"
            />
          </div>
          <button type="submit" className="btn btn-outline btn-sm mt-3 w-full">
            Appliquer
          </button>
        </form>

        <div>
          <label htmlFor="shop-sort" className="field-label">
            Trier par
          </label>
          <div className="relative">
            <select
              id="shop-sort"
              value={active("sort") ?? "featured"}
              onChange={(event) => apply({ sort: event.target.value })}
              className="field h-11 text-sm"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
              <ChevronDownIcon className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-2 self-start text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-deep transition-colors hover:text-accent"
          >
            <CloseIcon className="h-3.5 w-3.5" />
            Tout effacer
          </button>
        )}

        <p className="hidden text-[12px] text-grey-soft lg:block">
          Paiement à la livraison disponible dans tout le Cameroun.
        </p>
      </aside>
    </div>
  );
}

/** Compact summary line under the product grid toolbar (mobile). */
export function ActiveFilterChips({
  searchParams,
}: {
  searchParams: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const sp = new URLSearchParams(searchParams);
  const chips: { key: string; label: string }[] = [];
  const category = sp.get("category");
  const size = sp.get("size");
  const color = sp.get("color");
  const q = sp.get("q");
  if (q) chips.push({ key: "q", label: `« ${q} »` });
  if (category) chips.push({ key: "category", label: category });
  if (size) chips.push({ key: "size", label: `Taille ${size}` });
  if (color) chips.push({ key: "color", label: color });

  if (chips.length === 0) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((chip) => {
        const params = new URLSearchParams(searchParams);
        params.delete(chip.key);
        params.delete("page");
        const qs = params.toString();
        return (
          <button
            key={chip.key}
            type="button"
            onClick={() => {
              startTransition(() => {
                router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
              });
            }}
            className="inline-flex items-center gap-1.5 border border-line bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-black"
          >
            {chip.label}
            <CloseIcon className="h-3 w-3" />
          </button>
        );
      }      )}
    </div>
  );
}
