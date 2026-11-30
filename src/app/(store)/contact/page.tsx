import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { getStoreSettings } from "@/lib/queries/store";
import { formatPhone } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contact | NGOÀ FOOTWEAR",
  description:
    "Une question sur une commande, une taille ou une livraison ? Contactez l'équipe NGOÀ FOOTWEAR.",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10 md:py-20">
      <header className="border-b border-line pb-8 md:pb-10">
        <p className="eyebrow">Service client</p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.4rem)] leading-[0.96]">
          Parlons de votre commande.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-grey">
          Réponse sous 24 h ouvrées. Pour une commande en cours, gardez votre
          référence NGO-XXXXXX à portée de main.
        </p>
      </header>

      <div className="mt-12 grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <ContactForm />

        <aside className="space-y-8">
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-[24px] leading-none">Nous joindre</h2>
            <ul className="mt-5 space-y-4 text-[15px]">
              {settings.contactPhone && (
                <li>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
                    Téléphone
                  </span>
                  <a
                    href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}
                    className="link-underline mt-1 inline-block font-semibold"
                  >
                    {formatPhone(settings.contactPhone)}
                  </a>
                </li>
              )}
              {settings.whatsapp && (
                <li>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
                    WhatsApp
                  </span>
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline mt-1 inline-block font-semibold"
                  >
                    {formatPhone(settings.whatsapp)}
                  </a>
                </li>
              )}
              {settings.contactEmail && (
                <li>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
                    Email
                  </span>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="link-underline mt-1 inline-block font-semibold"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              <li>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Adresse
                </span>
                <span className="mt-1 block">{settings.addressLine}</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-[24px] leading-none">
              Suivre une commande
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-grey">
              Référence et téléphone suffisent pour connaître l’état exact de votre
              livraison, à toute heure.
            </p>
            <Link href="/order-tracking" className="btn btn-outline btn-sm mt-5">
              Ouvrir le suivi
            </Link>
          </div>

          <div>
            <h2 className="font-display text-[24px] leading-none">
              Livraison et retours
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-grey">
              Délais par ville, frais, conditions de retour : tout est centralisé
              dans les informations.
            </p>
            <Link href="/informations" className="btn btn-outline btn-sm mt-5">
              Lire les informations
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
