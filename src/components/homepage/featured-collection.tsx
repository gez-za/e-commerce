import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { AnimatedHeading, Reveal } from "@/components/animations/reveal";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getProducts } from "@/lib/queries/catalog";

const SPANS = [
  "lg:col-span-6 lg:row-span-2",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
];

/** Asymmetric editorial grid: first product doubles as the visual anchor. */
export async function FeaturedCollection() {
  const { items } = await getProducts({ flag: "featured", sort: "featured" });
  const products = items.slice(0, 6);
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <p className="eyebrow">Sélection</p>
          <AnimatedHeading
            text="Pièces choisies"
            className="mt-3 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.98]"
          />
        </div>
        <Link href="/shop?sort=featured" className="link-underline btn btn-ghost">
          Tout voir
          <ArrowRightIcon />
        </Link>
      </Reveal>

      <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
        {products.map((product, index) => (
          <Reveal
            key={product.id}
            delay={Math.min(index * 0.06, 0.3)}
            className={SPANS[index] ?? "lg:col-span-4"}
          >
            <ProductCard
              product={product}
              priority={index === 0}
              sizes={index === 0 ? "(max-width: 1024px) 100vw, 50vw" : undefined}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
