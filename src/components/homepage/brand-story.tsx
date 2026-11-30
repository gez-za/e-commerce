import Image from "next/image";
import Link from "next/link";
import { Reveal, AnimatedHeading } from "@/components/animations/reveal";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getProducts } from "@/lib/queries/catalog";
import { getHomepageSettings } from "@/lib/queries/store";
import { resolveImageUrl } from "@/lib/utils";

export async function BrandStory() {
  const [settings, featured] = await Promise.all([
    getHomepageSettings(),
    getProducts({ sort: "featured" }),
  ]);

  const product = featured.items[0] ?? null;
  const image = product?.images[1] ?? product?.images[0] ?? null;
  const src = resolveImageUrl(image?.url, "product-images");

  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-28">
        <Reveal y={40}>
          {src && (
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-white">
              <Image
                src={src}
                alt={image?.alt ?? "Détail NGOÀ FOOTWEAR"}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          )}
        </Reveal>

        <div>
          <p className="eyebrow">La maison</p>
          <AnimatedHeading
            text={settings.storyTitle ?? "Une maison camerounaise"}
            className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02]"
          />
          <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-grey">
            {settings.storyText ??
              "NGOÀ FOOTWEAR habille les pas avec exigence : matières choisies, séries limitées, finitions irréprochables."}
          </p>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-grey">
            De Douala à Yaoundé, chaque paire est pensée pour la ville africaine
            contemporaine : un style sans compromis, une qualité qui se voit et
            se sent au premier pas.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-8">
            <Link href="/about" className="btn btn-dark">
              Notre histoire
              <ArrowRightIcon />
            </Link>
            <ul className="grid grid-cols-2 gap-6 text-[11px] font-semibold uppercase tracking-[0.16em]">
              <li>
                <span className="block font-display text-[30px] font-normal text-accent-deep">12</span>
                coloris en série
              </li>
              <li>
                <span className="block font-display text-[30px] font-normal text-accent-deep">7j</span>
                pour changer d’avis
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
