"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { ArrowRightIcon, CloseIcon, RefreshIcon, TruckIcon } from "@/components/ui/icons";
import { cn, formatXAF, resolveImageUrl } from "@/lib/utils";

export function CartView() {
  const { lines, hydrated, subtotalXaf, setQuantity, removeLine } = useCart();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1100px] px-5 py-16 md:px-10">
        <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-grey">
          Chargement du panier...
        </p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1100px] px-5 py-16 md:px-10 md:py-24">
        <div className="border border-line px-6 py-20 text-center">
          <p className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight">
            Votre panier est vide.
          </p>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-grey">
            Les paires que vous ajoutez apparaîtront ici, prêtes pour le
            paiement à la livraison.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn btn-dark">
              Découvrir la boutique
              <ArrowRightIcon />
            </Link>
            <Link href="/collections" className="btn btn-outline">
              Voir les collections
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 md:px-10 md:py-16">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
        <div>
          <p className="eyebrow">Votre sélection</p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">
            Panier
          </h1>
        </div>
        <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {lines.reduce((sum, line) => sum + line.quantity, 0)} article
          {lines.reduce((sum, line) => sum + line.quantity, 0) > 1 ? "s" : ""}
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <ul className="border-t border-line">
          {lines.map((line) => {
            const src = resolveImageUrl(line.image, "product-images");
            return (
              <li
                key={line.variantId}
                className="relative flex gap-4 border-b border-line py-6 sm:gap-6"
              >
                <Link
                  href={`/products/${line.slug}`}
                  className="relative block h-28 w-24 shrink-0 overflow-hidden border border-line bg-white sm:h-36 sm:w-28"
                >
                  {src && (
                    <Image
                      src={src}
                      alt={line.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${line.slug}`}
                        className="font-display text-[20px] leading-tight hover:text-accent-deep sm:text-[24px]"
                      >
                        {line.name}
                      </Link>
                      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
                        {line.colorName} · Taille {line.size}
                      </p>
                      <p className="mt-1 text-[13px] text-grey">
                        {formatXAF(line.unitPriceXaf)} l’unité
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLine(line.variantId)}
                      aria-label={`Retirer ${line.name}`}
                      className="p-1 text-grey transition-colors hover:text-accent-deep"
                    >
                      <CloseIcon />
                    </button>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-4 pt-4">
                    <div className="flex items-center border border-line">
                      <button
                        type="button"
                        onClick={() => setQuantity(line.variantId, line.quantity - 1)}
                        aria-label="Diminuer"
                        className="flex h-10 w-10 items-center justify-center text-[16px] transition-colors hover:bg-accent hover:text-white"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-[14px] font-semibold">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(line.variantId, line.quantity + 1)}
                        aria-label="Augmenter"
                        className="flex h-10 w-10 items-center justify-center text-[16px] transition-colors hover:bg-accent hover:text-white"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-[15px] font-semibold whitespace-nowrap">
                      {formatXAF(line.unitPriceXaf * line.quantity)}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-[24px] leading-none">Récapitulatif</h2>

            <dl className="mt-6 space-y-3 text-[14px]">
              <div className="flex justify-between gap-4">
                <dt className="text-grey">Sous-total</dt>
                <dd className="font-semibold">{formatXAF(subtotalXaf)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-grey">Livraison</dt>
                <dd className="text-grey">Calculée à l’étape suivante</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                Total estimé
              </span>
              <span className="font-display text-[26px] leading-none">
                {formatXAF(subtotalXaf)}
              </span>
            </div>

            <Link href="/checkout" className="btn btn-dark btn-block mt-6">
              Passer la commande
              <ArrowRightIcon />
            </Link>

            <Link
              href="/shop"
              className="link-underline mt-5 inline-block text-[11px] font-semibold uppercase tracking-[0.16em] text-grey hover:text-black"
            >
              Continuer mes achats
            </Link>
          </div>

          <ul className="mt-6 space-y-3 text-[12px] font-semibold uppercase tracking-[0.12em]">
            <li className="flex items-center gap-2.5">
              <TruckIcon className="h-4 w-4 text-accent" />
              Livraison 24h à 48h
            </li>
            <li className="flex items-center gap-2.5">
              <RefreshIcon className="h-4 w-4 text-accent" />
              Retours sous 7 jours
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

/** Small helper used in checkout summary rows. */
export function CartLineSummary({
  name,
  detail,
  quantity,
  total,
  active = false,
}: {
  name: string;
  detail: string;
  quantity: number;
  total: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 py-3 text-[14px]",
        active && "font-semibold",
      )}
    >
      <div className="min-w-0">
        <p className="truncate">{name}</p>
        <p className="mt-0.5 text-[12px] text-grey">
          {detail} · ×{quantity}
        </p>
      </div>
      <span className="whitespace-nowrap">{total}</span>
    </div>
  );
}
