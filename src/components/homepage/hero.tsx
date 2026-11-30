import Link from "next/link";
import { HeroStage, type HeroSlide } from "@/components/homepage/hero-stage";
import { ModelStage } from "@/components/homepage/model-stage";
import { ArrowRightIcon, RefreshIcon, TruckIcon, CheckIcon } from "@/components/ui/icons";
import { getProducts } from "@/lib/queries/catalog";
import { getStoreSettings } from "@/lib/queries/store";
import { resolveImageUrl } from "@/lib/utils";

const PROOF = [
  { icon: TruckIcon, label: "Livraison 24h à 48h" },
  { icon: CheckIcon, label: "Paiement à la livraison" },
  { icon: RefreshIcon, label: "Retours sous 7 jours" },
];

export async function Hero() {
  const [settings, featured] = await Promise.all([
    getStoreSettings(),
    getProducts({ flag: "featured", sort: "featured" }),
  ]);

  const slides: HeroSlide[] = featured.items
    .filter((item) => item.modelUrl && item.images.length > 0)
    .slice(0, 4)
    .map((item) => ({
      url: item.modelUrl as string,
      name: item.name,
      image: resolveImageUrl(item.images[0]?.url, "product-images"),
    }));

  const product =
    featured.items.find((item) => item.modelUrl && item.images.length > 0) ??
    featured.items[0] ??
    null;

  const modelUrl = product?.modelUrl ?? null;
  const image = product?.images[0];
  const imageUrl = resolveImageUrl(image?.url, "product-images");

  return (
    <section className="relative border-b border-line">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pt-10 md:px-10 lg:min-h-[calc(100svh-108px)] lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pt-0">
        <div className="relative z-10 pb-4 lg:pb-0">
          <p className="hero-enter eyebrow" style={{ animationDelay: "60ms" }}>
            Maison de sneakers · Douala
          </p>

          <h1
            className="hero-enter mt-5 font-display text-[clamp(3rem,7.6vw,6.4rem)] leading-[0.94] tracking-[-0.01em]"
            style={{ animationDelay: "160ms" }}
          >
            {settings.heroTitle ?? "Marchez avec intention."}
          </h1>

          <p
            className="hero-enter mt-6 max-w-md text-[16px] leading-relaxed text-grey"
            style={{ animationDelay: "300ms" }}
          >
            {settings.heroSubtitle ??
              "Sneakers premium, éditions limitées, livrées dans tout le Cameroun."}
          </p>

          <div
            className="hero-enter mt-9 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "420ms" }}
          >
            <Link href="/shop" className="btn btn-primary">
              Découvrir la collection
              <ArrowRightIcon />
            </Link>
            <Link href="/collections" className="btn btn-outline">
              Voir les éditions
            </Link>
          </div>

          <ul
            className="hero-enter mt-12 grid max-w-xl grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-3"
            style={{ animationDelay: "560ms" }}
          >
            {PROOF.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                <Icon className="h-4 w-4 text-accent" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-enter" style={{ animationDelay: "340ms" }}>
          {slides.length > 0 ? (
            <HeroStage
              slides={slides}
              imageAlt={slides[0].name}
              priority
              className="aspect-[4/5] w-full lg:aspect-[4/4.4] lg:h-[74vh]"
              label="Plusieurs modèles 3D de sneakers animés, un modèle sort du carton"
            />
          ) : (
            <ModelStage
              modelUrl={modelUrl}
              imageUrl={imageUrl}
              imageAlt={image?.alt ?? product?.name ?? "Sneaker NGOÀ FOOTWEAR"}
              priority
              autoRotate
              className="aspect-[4/5] w-full lg:aspect-[4/4.4] lg:h-[74vh]"
              label="Modèle 3D de la sneaker en vedette"
            />
          )}
        </div>
      </div>
    </section>
  );
}
