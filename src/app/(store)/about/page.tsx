import type { Metadata } from "next";
import Link from "next/link";
import { Reveal, AnimatedHeading } from "@/components/animations/reveal";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getStoreSettings } from "@/lib/queries/store";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Notre histoire | NGOÀ FOOTWEAR",
  description:
    "NGOÀ FOOTWEAR, maison camerounaise de sneakers premium : séries limitées, matières choisies, livraison dans tout le Cameroun.",
};

const VALUES = [
  {
    title: "Exigence",
    text: "Chaque paire passe entre les mains d'un contrôle avant de porter le nom NGOÀ. Coudure, colle, semelle : rien ne part sans validation.",
  },
  {
    title: "Séries courtes",
    text: "Nous produisons peu, mais juste. Les coloris sortent en quantités limitées et ne sont jamais reproduits à l'identique.",
  },
  {
    title: "Ici, maintenant",
    text: "Une maison camerounaise qui livre partout au pays, répond au téléphone et assume chaque promesse de délai.",
  },
];

export default async function AboutPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10 md:py-20">
      <header className="border-b border-line pb-10 md:pb-14">
        <p className="eyebrow">La maison</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.96]">
          {settings.aboutText
            ? "Une adresse, une exigence."
            : "Marcher avec exigence, depuis Douala."}
        </h1>
      </header>

      <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
        <Reveal className="space-y-5 text-[16px] leading-relaxed text-grey">
          <p>
            NGOÀ FOOTWEAR est né d’une frustration simple : trouver au Cameroun des
            sneakers qui tiennent la comparaison avec les grandes maisons, sans
            passer par des détours interminables.
          </p>
          <p>
            Nous dessinons des classiques aux lignes nettes, en matières
            choisies : cuirs pleine fleur, textiles techniques, semelles à mémoire
            de forme. Les séries sont courtes, les coloris réfléchis, les finitions
            irréprochables.
          </p>
          <p>
            {settings.aboutText ??
              "De Bonapriso à Bonamoussadi, de Yaoundé à Bafoussam : chaque commande est préparée, appelée, livrée par une équipe qui habite la ville qu'elle sert."}
          </p>
        </Reveal>

        <Reveal delay={0.12} className="space-y-5 text-[16px] leading-relaxed text-grey">
          <p>
            Notre promesse tient en trois mots : qualité visible, prix juste,
            livraison tenue. Le paiement reste à la livraison, parce que la
            confiance se construit face à la porte, pas derrière un écran.
          </p>
          <p>
            Derrière chaque référence : un contrôle qualité, un numéro de série, et
            une équipe qui décroche. Une question de taille, un échange, un retour
            : tout passe par la même ligne, la même personne, le même délai.
          </p>
          <p className="font-display text-[22px] leading-snug text-black">
            « Nous ne vendons pas des chaussures. Nous accompagnons des pas. »
          </p>
        </Reveal>
      </div>

      <section className="mt-20 border-t border-line pt-12 md:mt-28">
        <AnimatedHeading
          text="Ce qui ne change pas"
          className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-none"
        />
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.1}>
              <p className="text-[11px] font-semibold tracking-[0.3em] text-accent">
                0{index + 1}
              </p>
              <h2 className="mt-3 font-display text-[26px] leading-none">
                {value.title}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-grey">{value.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-line pt-12 md:mt-28">
        <Link href="/shop" className="btn btn-dark">
          Découvrir la collection
          <ArrowRightIcon />
        </Link>
        <Link href="/contact" className="btn btn-outline">
          Parler à l’équipe
        </Link>
        <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {settings.addressLine ?? "Bonapriso, Douala, Cameroun"}
        </p>
      </section>
    </div>
  );
}
