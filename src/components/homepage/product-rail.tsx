import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { AnimatedHeading, Reveal } from "@/components/animations/reveal";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getProducts } from "@/lib/queries/catalog";

type Props = {
  flag: "new" | "best";
  eyebrow: string;
  title: string;
  href: string;
  linkLabel: string;
  className?: string;
};

export async function ProductRail({ flag, eyebrow, title, href, linkLabel, className }: Props) {
  const { items } = await getProducts(
    flag === "new"
      ? { flag: "new", sort: "newest" }
      : { flag: "best", sort: "popular" },
  );
  const products = items.slice(0, 4);
  if (products.length === 0) return null;

  return (
    <section className={className ?? "border-t border-line"}>
      <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <AnimatedHeading
              text={title}
              className="mt-3 font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.98]"
            />
          </div>
          <Link href={href} className="link-underline btn btn-ghost">
            {linkLabel}
            <ArrowRightIcon />
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={Math.min(index * 0.07, 0.28)}>
              <ProductCard product={product} sizes="(max-width: 1024px) 50vw, 25vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
