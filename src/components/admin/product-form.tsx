"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { createClient } from "@/lib/supabase/client";
import { productSaveSchema } from "@/lib/server/product-save";
import { cn, resolveImageUrl, slugify } from "@/lib/utils";
import type { CategoryOption, CollectionCard } from "@/types/domain";

export type ProductEditData = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  collectionId: string | null;
  priceXaf: number;
  compareAtPriceXaf: number | null;
  modelUrl: string | null;
  status: "draft" | "published";
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  material: string | null;
  care: string | null;
  variants: {
    id: string;
    size: string;
    colorName: string;
    colorHex: string | null;
    sku: string;
    priceXaf: number | null;
    initialStock: number;
  }[];
  images: { id: string; url: string; alt: string | null; position: number }[];
};

type VariantDraft = {
  id?: string;
  size: string;
  colorName: string;
  colorHex: string;
  sku: string;
  price: string;
  stock: string;
};

type ImageDraft = {
  id?: string;
  url: string;
  alt: string;
};

type Props = {
  categories: CategoryOption[];
  collections: CollectionCard[];
  product?: ProductEditData | null;
  modelOptions: string[];
};

function emptyVariant(index: number): VariantDraft {
  return {
    size: "",
    colorName: "",
    colorHex: "#111111",
    sku: `NGOA-REF-${index + 1}`,
    price: "",
    stock: "0",
  };
}

export function ProductForm({ categories, collections, product, modelOptions }: Props) {
  const router = useRouter();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [collectionId, setCollectionId] = useState(product?.collectionId ?? "");
  const [price, setPrice] = useState(product ? String(product.priceXaf) : "");
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPriceXaf != null ? String(product.compareAtPriceXaf) : "",
  );
  const [modelUrl, setModelUrl] = useState(product?.modelUrl ?? "");
  const [status, setStatus] = useState<"draft" | "published">(product?.status ?? "draft");
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isNew, setIsNew] = useState(product?.isNew ?? true);
  const [isBestSeller, setIsBestSeller] = useState(product?.isBestSeller ?? false);
  const [material, setMaterial] = useState(product?.material ?? "");
  const [care, setCare] = useState(product?.care ?? "");

  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    product && product.variants.length > 0
      ? product.variants.map((variant) => ({
          id: variant.id,
          size: variant.size,
          colorName: variant.colorName,
          colorHex: variant.colorHex ?? "#111111",
          sku: variant.sku,
          price: variant.priceXaf != null ? String(variant.priceXaf) : "",
          stock: String(variant.initialStock),
        }))
      : [emptyVariant(0)],
  );

  const [images, setImages] = useState<ImageDraft[]>(() =>
    product?.images
      ? [...product.images]
          .sort((a, b) => a.position - b.position)
          .map((image) => ({ id: image.id, url: image.url, alt: image.alt ?? "" }))
      : [],
  );

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // The slug follows the name until the merchant edits it by hand.
  const effectiveSlug = slugTouched ? slug : slugify(name);

  const title = product ? "Modifier le produit" : "Nouveau produit";

  const canAddImage = images.length < 12;

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((current) =>
      current.map((variant, i) => (i === index ? { ...variant, ...patch } : variant)),
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    const supabase = createClient();
    const room = 12 - images.length;
    const files = Array.from(fileList).slice(0, room);

    for (const file of files) {
      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
      const path = `products/${product?.id ?? "draft"}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) {
        toast.push(`Échec du téléversement : ${file.name}`, "error");
        continue;
      }
      setImages((current) => [...current, { url: path, alt: name }]);
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit() {
    if (saving) return;
    setError(null);

    const payload = {
      product: {
        name: name.trim(),
        slug: effectiveSlug.trim(),
        description: description.trim(),
        categoryId,
        collectionId: collectionId || null,
        priceXaf: Number.parseInt(price, 10),
        compareAtPriceXaf: compareAtPrice ? Number.parseInt(compareAtPrice, 10) : null,
        modelUrl: modelUrl.trim() || null,
        status,
        isFeatured,
        isNew,
        isBestSeller,
        material: material.trim() || null,
        care: care.trim() || null,
      },
      variants: variants.map((variant) => ({
        id: variant.id,
        size: variant.size.trim(),
        colorName: variant.colorName.trim(),
        colorHex: variant.colorHex || null,
        sku: variant.sku.trim().toUpperCase(),
        priceXaf: variant.price ? Number.parseInt(variant.price, 10) : null,
        initialStock: Number.parseInt(variant.stock, 10) || 0,
      })),
      images: images.map((image, index) => ({
        id: image.id,
        url: image.url,
        alt: image.alt.trim() || null,
        position: index,
      })),
    };

    const parsed = productSaveSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        {
          method: product ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(data?.error ?? "save failed");
      }
      toast.push(product ? "Produit mis à jour." : "Produit créé.", "success");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message !== "save failed"
          ? err.message
          : "Enregistrement impossible.",
      );
    } finally {
      setSaving(false);
    }
  }

  const flagBoxes = useMemo(
    () => [
      { label: "En vedette", checked: isFeatured, onChange: setIsFeatured },
      { label: "Nouveau", checked: isNew, onChange: setIsNew },
      { label: "Meilleure vente", checked: isBestSeller, onChange: setIsBestSeller },
    ],
    [isFeatured, isNew, isBestSeller],
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-grey"
          >
            ← Produits
          </Link>
          <h1 className="mt-3 font-display text-[36px] leading-none">{title}</h1>
        </div>
        {product && (
          <Link
            href={`/products/${product.slug}`}
            target="_blank"
            className="btn btn-outline btn-sm"
          >
            Voir en ligne
          </Link>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="border border-accent bg-accent/10 px-4 py-3 text-[14px] font-semibold text-accent-deep"
        >
          {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Identité</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="product-name" className="field-label">
                  Nom du produit
                </label>
                <input
                  id="product-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="field"
                  placeholder="Ex. Classique Bone"
                />
              </div>
              <div>
                <label htmlFor="product-slug" className="field-label">
                  Slug (URL)
                </label>
                <input
                  id="product-slug"
                  value={effectiveSlug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value.toLowerCase());
                  }}
                  className="field font-mono text-sm"
                  placeholder="classique-bone"
                />
              </div>
              <div>
                <label htmlFor="product-status" className="field-label">
                  Statut
                </label>
                <select
                  id="product-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as "draft" | "published")}
                  className="field"
                >
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-6">
              {flagBoxes.map((flag) => (
                <label key={flag.label} className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold">
                  <input
                    type="checkbox"
                    checked={flag.checked}
                    onChange={(event) => flag.onChange(event.target.checked)}
                    className="h-4 w-4 accent-[#bc5a2e]"
                  />
                  {flag.label}
                </label>
              ))}
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Description</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="product-description" className="field-label">
                  Texte de présentation
                </label>
                <textarea
                  id="product-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="field min-h-[140px]"
                  placeholder="Matières, sensation au port, cas d'usage..."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="product-material" className="field-label">
                    Matières
                  </label>
                  <input
                    id="product-material"
                    value={material}
                    onChange={(event) => setMaterial(event.target.value)}
                    className="field"
                    placeholder="Cuir pleine fleur, textile technique..."
                  />
                </div>
                <div>
                  <label htmlFor="product-care" className="field-label">
                    Entretien
                  </label>
                  <input
                    id="product-care"
                    value={care}
                    onChange={(event) => setCare(event.target.value)}
                    className="field"
                    placeholder="Brosse douce, produit cuir neutre..."
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Variantes</h2>
            <p className="mt-2 text-[13px] text-grey">
              Une ligne par taille et coloris. Le stock initial sert de base aux
              ajustements futures.
            </p>

            <div className="mt-5 space-y-4">
              {variants.map((variant, index) => (
                <div
                  key={variant.id ?? `new-${index}`}
                  className="grid gap-3 border border-line p-4 sm:grid-cols-2 lg:grid-cols-[80px_1fr_120px_1fr_100px_100px_auto]"
                >
                  <div>
                    <label className="field-label" htmlFor={`variant-size-${index}`}>
                      Taille
                    </label>
                    <input
                      id={`variant-size-${index}`}
                      value={variant.size}
                      onChange={(event) => updateVariant(index, { size: event.target.value })}
                      className="field h-10 text-sm"
                      placeholder="42"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`variant-color-${index}`}>
                      Coloris
                    </label>
                    <input
                      id={`variant-color-${index}`}
                      value={variant.colorName}
                      onChange={(event) => updateVariant(index, { colorName: event.target.value })}
                      className="field h-10 text-sm"
                      placeholder="Noir"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`variant-hex-${index}`}>
                      Code
                    </label>
                    <input
                      id={`variant-hex-${index}`}
                      value={variant.colorHex}
                      onChange={(event) => updateVariant(index, { colorHex: event.target.value })}
                      className="field h-10 font-mono text-sm"
                      placeholder="#111111"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`variant-sku-${index}`}>
                      SKU
                    </label>
                    <input
                      id={`variant-sku-${index}`}
                      value={variant.sku}
                      onChange={(event) => updateVariant(index, { sku: event.target.value })}
                      className="field h-10 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`variant-stock-${index}`}>
                      Stock
                    </label>
                    <input
                      id={`variant-stock-${index}`}
                      type="number"
                      min={0}
                      value={variant.stock}
                      onChange={(event) => updateVariant(index, { stock: event.target.value })}
                      className="field h-10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor={`variant-price-${index}`}>
                      Prix variant
                    </label>
                    <input
                      id={`variant-price-${index}`}
                      type="number"
                      min={0}
                      value={variant.price}
                      onChange={(event) => updateVariant(index, { price: event.target.value })}
                      placeholder="optionnel"
                      className="field h-10 text-sm"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() =>
                        setVariants((current) =>
                          current.length > 1 ? current.filter((_, i) => i !== index) : current,
                        )
                      }
                      disabled={variants.length <= 1}
                      className="h-10 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-grey transition-colors hover:text-accent-deep disabled:opacity-40"
                    >
                      Retirer
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setVariants((current) => [...current, emptyVariant(current.length)])}
              className="btn btn-outline btn-sm mt-4"
            >
              + Ajouter une variante
            </button>
          </section>
        </div>

        <div className="space-y-6">
          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Prix</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="product-price" className="field-label">
                  Prix de vente (FCFA)
                </label>
                <input
                  id="product-price"
                  type="number"
                  min={1000}
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="field"
                  placeholder="45000"
                />
              </div>
              <div>
                <label htmlFor="product-compare" className="field-label">
                  Prix barré (optionnel)
                </label>
                <input
                  id="product-compare"
                  type="number"
                  min={0}
                  value={compareAtPrice}
                  onChange={(event) => setCompareAtPrice(event.target.value)}
                  className="field"
                  placeholder="55000"
                />
              </div>
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Classement</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="product-category" className="field-label">
                  Catégorie
                </label>
                <select
                  id="product-category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="field"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="product-collection" className="field-label">
                  Collection
                </label>
                <select
                  id="product-collection"
                  value={collectionId}
                  onChange={(event) => setCollectionId(event.target.value)}
                  className="field"
                >
                  <option value="">Aucune</option>
                  {collections.map((collection) => (
                    <option key={collection.id} value={collection.id}>
                      {collection.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Modèle 3D</h2>
            <p className="mt-2 text-[13px] text-grey">
              Chemin du GLB servi depuis /public/models.
            </p>
            <div className="mt-4">
              <label htmlFor="product-model" className="field-label">
                URL du modèle
              </label>
              <input
                id="product-model"
                list="model-options"
                value={modelUrl}
                onChange={(event) => setModelUrl(event.target.value)}
                className="field font-mono text-sm"
                placeholder="/models/colorway-01.glb"
              />
              <datalist id="model-options">
                {modelOptions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Images</h2>
            <p className="mt-2 text-[13px] text-grey">
              {images.length}/12 · première image = vignette catalogue.
            </p>

            <ul className="mt-4 space-y-3">
              {images.map((image, index) => {
                const src = resolveImageUrl(image.url, "product-images");
                return (
                  <li key={image.id ?? `${image.url}-${index}`} className="flex gap-3 border border-line p-3">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-line bg-white">
                      {src && (
                        <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        value={image.alt}
                        onChange={(event) =>
                          setImages((current) =>
                            current.map((item, i) =>
                              i === index ? { ...item, alt: event.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Texte alternatif"
                        className="field h-9 text-sm"
                      />
                      <p className="truncate font-mono text-[11px] text-grey">{image.url}</p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveImage(index, -1)}
                        aria-label="Monter"
                        className="h-7 w-7 border border-line text-[12px] hover:border-black"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(index, 1)}
                        aria-label="Descendre"
                        className="h-7 w-7 border border-line text-[12px] hover:border-black"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((current) => current.filter((_, i) => i !== index))
                        }
                        aria-label="Supprimer l'image"
                        className="h-7 w-7 border border-line text-[12px] text-grey hover:border-accent hover:text-accent-deep"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => handleFiles(event.target.files)}
                className="hidden"
                id="product-images"
              />
              <label
                htmlFor="product-images"
                className={cn(
                  "btn btn-outline btn-sm cursor-pointer",
                  (!canAddImage || uploading) && "pointer-events-none opacity-50",
                )}
              >
                {uploading ? "Téléversement..." : canAddImage ? "+ Ajouter des images" : "Limite atteinte"}
              </label>
            </div>
          </section>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-end gap-3 px-5 py-3.5 md:px-8">
          <Link href="/admin/products" className="btn btn-ghost text-grey">
            Annuler
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="btn btn-dark"
          >
            {saving
              ? "Enregistrement..."
              : product
                ? "Enregistrer les modifications"
                : "Créer le produit"}
          </button>
        </div>
      </div>
    </div>
  );
}
