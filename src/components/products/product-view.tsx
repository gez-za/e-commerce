"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ModelStage } from "@/components/homepage/model-stage";
import { useCart } from "@/components/cart/cart-provider";
import { useToast } from "@/components/ui/toast-provider";
import { CheckIcon, RefreshIcon, TruckIcon } from "@/components/ui/icons";
import { cn, formatXAF, resolveImageUrl } from "@/lib/utils";
import type { ProductDetail, ProductVariantOption } from "@/types/domain";

type Props = {
  product: ProductDetail;
  deliveryInfo: string | null;
  returnPolicy: string | null;
};

export function ProductView({ product, deliveryInfo, returnPolicy }: Props) {
  const { addLine } = useCart();
  const toast = useToast();

  const [mediaTab, setMediaTab] = useState<"photos" | "model">("photos");
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const colors = useMemo(() => {
    const seen = new Map<string, { name: string; hex: string | null }>();
    for (const variant of product.variants) {
      if (!seen.has(variant.colorName)) {
        seen.set(variant.colorName, { name: variant.colorName, hex: variant.colorHex });
      }
    }
    return [...seen.values()];
  }, [product.variants]);

  const [selectedColor, setSelectedColor] = useState(colors[0]?.name ?? "");
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const colorVariants = product.variants.filter(
    (variant) => variant.colorName === selectedColor,
  );
  const sizes = useMemo(
    () => [...new Set(colorVariants.map((variant) => variant.size))],
    [colorVariants],
  );
  const selectedVariant: ProductVariantOption | null =
    colorVariants.find((variant) => variant.size === selectedSize) ?? null;
  const available = selectedVariant?.available ?? 0;

  const images = product.images;
  const currentImage = images[Math.min(imageIndex, Math.max(0, images.length - 1))];
  const mainImageUrl = resolveImageUrl(currentImage?.url ?? null, "product-images");
  const modelImageUrl = resolveImageUrl(images[0]?.url ?? null, "product-images");

  const hasPromo =
    product.compareAtPriceXaf !== null && product.compareAtPriceXaf > product.priceXaf;

  function handleAdd() {
    if (!selectedVariant || !selectedSize) return;
    addLine({
      variantId: selectedVariant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: modelImageUrl,
      size: selectedVariant.size,
      colorName: selectedVariant.colorName,
      colorHex: selectedVariant.colorHex,
      unitPriceXaf: product.priceXaf,
      compareAtPriceXaf: product.compareAtPriceXaf,
      quantity,
      maxStock: selectedVariant.available,
    });
    toast.push(`${product.name} · ${selectedVariant.size} ajouté au panier`, "success");
  }

  return (
    <div className="grid gap-10 py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-14">
      {/* ---------------------------------------------------------- media */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        {product.modelUrl && (
          <div className="mb-4 flex gap-6 border-b border-line" role="tablist" aria-label="Médias">
            <button
              type="button"
              role="tab"
              aria-selected={mediaTab === "photos"}
              onClick={() => setMediaTab("photos")}
              className={cn(
                "-mb-px border-b-2 pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                mediaTab === "photos"
                  ? "border-black text-black"
                  : "border-transparent text-grey hover:text-black",
              )}
            >
              Photos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mediaTab === "model"}
              onClick={() => setMediaTab("model")}
              className={cn(
                "-mb-px border-b-2 pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                mediaTab === "model"
                  ? "border-accent text-accent-deep"
                  : "border-transparent text-grey hover:text-black",
              )}
            >
              Vue 3D · Glissez pour tourner
            </button>
          </div>
        )}

        <div className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-white">
          {mediaTab === "model" && product.modelUrl ? (
            <ModelStage
              modelUrl={product.modelUrl}
              imageUrl={modelImageUrl}
              imageAlt={product.images[0]?.alt ?? product.name}
              interactive
              className="h-full w-full"
              label={`Modèle 3D ${product.name}`}
            />
          ) : mainImageUrl ? (
            <Image
              src={mainImageUrl}
              alt={currentImage?.alt ?? product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display text-[72px] text-black">N</span>
            </div>
          )}
        </div>

        {images.length > 1 && mediaTab === "photos" && (
          <ul className="mt-4 flex gap-3 overflow-x-auto scrollbar-none">
            {images.map((image, index) => {
              const src = resolveImageUrl(image.url, "product-images");
              if (!src) return null;
              return (
                <li key={image.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setImageIndex(index)}
                    aria-label={`Photo ${index + 1}`}
                    aria-current={index === imageIndex}
                    className={cn(
                      "relative block h-20 w-16 overflow-hidden border-2 bg-white transition-colors",
                      index === imageIndex ? "border-black" : "border-transparent hover:border-grey-soft",
                    )}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* ----------------------------------------------------------- info */}
      <div>
        <nav aria-label="Fil d'ariane" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
          <Link href="/shop" className="transition-colors hover:text-black">
            Boutique
          </Link>
          {product.categorySlug && product.categoryName && (
            <>
              <span className="mx-2 text-grey-soft">/</span>
              <Link
                href={`/shop?category=${product.categorySlug}`}
                className="transition-colors hover:text-black"
              >
                {product.categoryName}
              </Link>
            </>
          )}
        </nav>

        <h1 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-[1]">
          {product.name}
        </h1>

        <div className="mt-5 flex items-baseline gap-4">
          <p className="text-[20px] font-semibold">{formatXAF(product.priceXaf)}</p>
          {hasPromo && (
            <p className="text-[15px] text-grey line-through">
              {formatXAF(product.compareAtPriceXaf!)}
            </p>
          )}
          {product.isNew && (
            <span className="bg-black px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
              Nouveau
            </span>
          )}
        </div>

        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-grey">
          {product.description}
        </p>

        {/* colors */}
        {colors.length > 0 && (
          <div className="mt-8">
            <p className="field-label">
              Coloris : <span className="text-grey">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              {colors.map((color) => {
                const selected = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color.name);
                      setSelectedSize(null);
                    }}
                    aria-pressed={selected}
                    title={color.name}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all",
                      selected ? "border-accent" : "border-line hover:border-grey-soft",
                    )}
                  >
                    <span
                      className="block h-7 w-7 rounded-full border border-line"
                      style={{ backgroundColor: color.hex ?? "#d9d9d9" }}
                    />
                    <span className="sr-only">{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* sizes */}
        <div className="mt-7">
          <div className="flex items-baseline justify-between">
            <p className="field-label">
              Taille : <span className="text-grey">{selectedSize ?? "choisissez"}</span>
            </p>
            <Link
              href="/informations#tailles"
              className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-grey hover:text-black"
            >
              Guide des tailles
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {sizes.map((size) => {
              const variant = colorVariants.find((item) => item.size === size);
              const soldOut = !variant || variant.available <= 0;
              const selected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={soldOut}
                  aria-pressed={selected}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    "min-w-12 border px-3 py-2.5 text-[13px] font-semibold transition-colors",
                    selected
                      ? "border-black bg-black text-white"
                      : soldOut
                        ? "cursor-not-allowed border-line text-grey-soft line-through"
                        : "border-line text-black hover:border-black",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <p className="mt-3 min-h-5 text-[12px] font-semibold uppercase tracking-[0.12em]">
            {selectedVariant ? (
              available <= 0 ? (
                <span className="text-accent-deep">Épuisé</span>
              ) : available <= 5 ? (
                <span className="text-accent-deep">Plus que {available} en stock</span>
              ) : (
                <span className="text-grey">En stock, prêt à expédier</span>
              )
            ) : (
              <span className="text-grey">Sélectionnez une taille</span>
            )}
          </p>
        </div>

        {/* add to cart */}
        <div className="mt-7 flex flex-wrap items-stretch gap-3">
          <div className="flex items-center border border-line">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              aria-label="Diminuer la quantité"
              className="flex h-[52px] w-11 items-center justify-center text-[18px] transition-colors hover:bg-accent hover:text-white"
            >
              −
            </button>
            <span className="w-8 text-center text-[15px] font-semibold" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((value) =>
                  Math.min(
                    available > 0 ? Math.min(available, 20) : 20,
                    value + 1,
                  ),
                )
              }
              aria-label="Augmenter la quantité"
              className="flex h-[52px] w-11 items-center justify-center text-[18px] transition-colors hover:bg-accent hover:text-white"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!selectedVariant || available <= 0}
            className="btn btn-dark h-[52px] flex-1"
          >
            {!selectedSize
              ? "Choisissez une taille"
              : available <= 0
                ? "Épuisé"
                : "Ajouter au panier"}
          </button>
        </div>

        {/* trust */}
        <ul className="mt-7 grid gap-3 border-t border-line pt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-black sm:grid-cols-3">
          <li className="flex items-center gap-2">
            <TruckIcon className="h-4 w-4 text-accent" />
            Livraison 24h à 48h
          </li>
          <li className="flex items-center gap-2">
            <RefreshIcon className="h-4 w-4 text-accent" />
            Retours sous 7 jours
          </li>
          <li className="flex items-center gap-2">
            <CheckIcon className="h-4 w-4 text-accent" />
            Paiement à la livraison
          </li>
        </ul>

        {/* details */}
        <div className="mt-8">
          {(product.material || product.care) && (
            <details className="accordion">
              <summary>Matières et entretien</summary>
              <div className="accordion-body">
                {product.material && <p>{product.material}</p>}
                {product.care && <p className="mt-2">{product.care}</p>}
              </div>
            </details>
          )}

          <details className="accordion">
            <summary>Livraison</summary>
            <div className="accordion-body">
              {deliveryInfo ??
                "Livraison dans tout le Cameroun : 24 à 48 h à Douala et Yaoundé, 2 à 5 jours pour les autres villes. Les frais sont affichés au moment de la commande."}
            </div>
          </details>

          <details className="accordion">
            <summary>Retours</summary>
            <div className="accordion-body">
              {returnPolicy ??
                "Vous disposez de 7 jours après réception pour retourner une paire non portée, dans sa boîte d'origine. Le remboursement est effectué après contrôle du colis."}
            </div>
          </details>

          <details className="accordion">
            <summary>Paiement</summary>
            <div className="accordion-body">
              Paiement à la livraison : vous réglez en espèces à la réception de
              votre commande, après vérification de la paire. Aucun paiement en
              ligne requis.
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
