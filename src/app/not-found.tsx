import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-24 text-center md:px-10 md:py-36">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="mt-5 font-display text-[clamp(3rem,8vw,5.5rem)] leading-none">
        Cette page n’existe pas.
      </h1>
      <p className="mx-auto mt-6 max-w-md text-[16px] leading-relaxed text-grey">
        L’adresse a peut-être changé, ou la paire n’est plus en ligne. La
        collection, elle, vous attend.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-dark">
          Voir la boutique
          <ArrowRightIcon />
        </Link>
        <Link href="/" className="btn btn-outline">
          Retour à l’accueil
        </Link>
      </div>
    </div>
  );
}
