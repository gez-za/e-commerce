import Image from "next/image";
import Link from "next/link";
import { formatXAF, resolveImageUrl } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/types/domain";
import { cn } from "@/lib/utils";

type Props = {
  product: ProductCardData;
  priority?: boolean;
  className?: string;
  sizes?: string;
};

export function ProductCard({ product, priority = false, className, sizes }: Props) {
  const image = product.images[0];
  const src = resolveImageUrl(image?.url, "product-images");
  const isNew = product.isNew;
  const hasPromo =
    product.compareAtPriceXaf !== null && product.compareAtPriceXaf > product.priceXaf;

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn("group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent", className)}
    >
      <div className="relative aspect-[4/5] overflow-hidden border border-line bg-white">
        {src && (
          <Image
            src={src}
            alt={image?.alt ?? product.name}
            fill
            priority={priority}
            sizes={sizes ?? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"}
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
        )}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
          {isNew && (
            <span className="bg-black px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">
              Nouveau
            </span>
          )}
          {hasPromo && (
            <span className="bg-accent px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">
              Promotion
            </span>
          )}
        </div>
        <span className="absolute right-3 bottom-3 translate-y-2 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Voir le produit
        </span>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[18px] leading-tight transition-colors group-hover:text-accent-deep md:text-[21px]">
            {product.name}
          </h3>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-grey">
            {product.categoryName}
          </p>
          {product.colors.length > 0 && (
            <ul className="mt-3 flex items-center gap-1.5" aria-label="Coloris disponibles">
              {product.colors.slice(0, 4).map((color) => (
                <li
                  key={color.id}
                  title={color.name}
                  className="h-3 w-3 rounded-full border border-line"
                  style={{ backgroundColor: color.hex ?? "#d9d9d9" }}
                />
              ))}
              {product.colors.length > 4 && (
                <li className="text-[10px] text-grey">+{product.colors.length - 4}</li>
              )}
            </ul>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[14px] font-semibold whitespace-nowrap">{formatXAF(product.priceXaf)}</p>
          {hasPromo && (
            <p className="mt-0.5 text-[12px] text-grey line-through">
              {formatXAF(product.compareAtPriceXaf!)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
