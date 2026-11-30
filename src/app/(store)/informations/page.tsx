import type { Metadata } from "next";
import { Reveal } from "@/components/animations/reveal";
import { getDeliveryZones, getStoreSettings } from "@/lib/queries/store";
import { formatXAF } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Informations | NGOÀ FOOTWEAR",
  description:
    "Livraison, paiement à la livraison, retours, guide des tailles et mentions légales NGOÀ FOOTWEAR.",
};

const SIZE_GUIDE = [
  { size: "36", cm: "22,5 cm", us: "4,5" },
  { size: "37", cm: "23,0 cm", us: "5,5" },
  { size: "38", cm: "24,0 cm", us: "6" },
  { size: "39", cm: "24,5 cm", us: "7" },
  { size: "40", cm: "25,0 cm", us: "7,5" },
  { size: "41", cm: "25,5 cm", us: "8,5" },
  { size: "42", cm: "26,5 cm", us: "9" },
  { size: "43", cm: "27,0 cm", us: "10" },
  { size: "44", cm: "28,0 cm", us: "10,5" },
  { size: "45", cm: "28,5 cm", us: "11,5" },
];

function SectionTitle({
  id,
  eyebrow,
  title,
}: {
  id: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <div id={id} className="scroll-mt-32 border-b border-line pb-6">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.2rem)] leading-none">
        {title}
      </h2>
    </div>
  );
}

export default async function InformationsPage() {
  const [zones, settings] = await Promise.all([getDeliveryZones(), getStoreSettings()]);

  return (
    <div className="mx-auto max-w-[960px] px-5 py-12 md:px-10 md:py-20">
      <header className="border-b border-line pb-8 md:pb-10">
        <p className="eyebrow">Service client</p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.4rem)] leading-[0.96]">
          Tout savoir avant de commander.
        </h1>
      </header>

      {/* ------------------------------------------------------- livraison */}
      <Reveal className="mt-14">
        <SectionTitle id="livraison" eyebrow="01" title="Livraison" />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-grey">
          <p>
            {settings.deliveryInfo ??
              "Nous livrons dans les dix régions du Cameroun. Les commandes confirmées avant 15 h partent le jour même ; au-delà, le lendemain. Vous recevez un appel de confirmation avant chaque expédition."}
          </p>
        </div>

        {zones.length > 0 && (
          <table className="mt-7 w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-black">
                <th className="py-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  Zone
                </th>
                <th className="py-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  Délai
                </th>
                <th className="py-3 text-right text-[11px] font-semibold uppercase tracking-[0.16em]">
                  Frais
                </th>
              </tr>
            </thead>
            <tbody>
              {zones.map((zone) => (
                <tr key={zone.id} className="border-b border-line">
                  <td className="py-3.5 pr-4">
                    <span className="block font-semibold text-black">{zone.name}</span>
                    {zone.description && (
                      <span className="mt-0.5 block text-[13px] text-grey">
                        {zone.description}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 text-grey">{zone.estimatedDays}</td>
                  <td className="py-3.5 text-right font-semibold">
                    {formatXAF(zone.feeXaf)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Reveal>

      {/* ------------------------------------------------------- paiement */}
      <Reveal className="mt-16">
        <SectionTitle id="paiement" eyebrow="02" title="Paiement à la livraison" />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-grey">
          <p>
            Aucun paiement en ligne : vous réglez en espèces le jour de la
            livraison, après avoir vu et vérifié la paire. Le livreur porte la
            monnaie raisonnable.
          </p>
          <p>
            Après votre commande, nous appelons le numéro fourni pour confirmer
            l’adresse et le créneau. Sans confirmation, l’expédition est reportée.
          </p>
        </div>
      </Reveal>

      {/* --------------------------------------------------------- retours */}
      <Reveal className="mt-16">
        <SectionTitle id="retours" eyebrow="03" title="Retours et échanges" />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-grey">
          <p>
            {settings.returnPolicy ??
              "Vous disposez de 7 jours après réception pour retourner une paire non portée, dans sa boîte d'origine, avec le colis de livraison."}
          </p>
          <ul className="list-inside list-disc space-y-2">
            <li>Échange de taille offert une fois par commande.</li>
            <li>Remboursement après contrôle de la paire, sous 48 h ouvrées.</li>
            <li>Les paires portées, salies ou sans emballage ne sont pas reprises.</li>
          </ul>
        </div>
      </Reveal>

      {/* -------------------------------------------------------- tailles */}
      <Reveal className="mt-16">
        <SectionTitle id="tailles" eyebrow="04" title="Guide des tailles" />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-grey">
          <p>
            Mesurez votre pied du talon à l’orteil, le matin, en chaussettes
            fines, et reportez la mesure ci-dessous. Entre deux tailles, prenez la
            plus grande : nos coupes sont fidèles, légèrement structurées.
          </p>
        </div>
        <table className="mt-7 w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-black">
              <th className="py-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.16em]">
                Pointure FR
              </th>
              <th className="py-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.16em]">
                Longueur de pied
              </th>
              <th className="py-3 text-right text-[11px] font-semibold uppercase tracking-[0.16em]">
                Équivalent US
              </th>
            </tr>
          </thead>
          <tbody>
            {SIZE_GUIDE.map((row) => (
              <tr key={row.size} className="border-b border-line">
                <td className="py-3 pr-4 font-semibold">{row.size}</td>
                <td className="py-3 pr-4 text-grey">{row.cm}</td>
                <td className="py-3 text-right text-grey">{row.us}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      {/* ------------------------------------------------------ mentions */}
      <Reveal className="mt-16">
        <SectionTitle id="mentions" eyebrow="05" title="Mentions légales" />
        <div className="mt-6 space-y-4 text-[14px] leading-relaxed text-grey">
          <p>
            <strong className="text-black">Éditeur du site :</strong>{" "}
            {settings.storeName} — {settings.addressLine ?? "Bonapriso, Douala, Cameroun"}.
            Téléphone : {settings.contactPhone ?? "—"}. Email :{" "}
            {settings.contactEmail ?? "—"}.
          </p>
          <p>
            <strong className="text-black">Directeur de publication :</strong> le
            gérant de {settings.storeName}.
          </p>
          <p>
            <strong className="text-black">Hébergement :</strong> le site est
            hébergé par un prestataire cloud dont les coordonnées sont communiquées
            sur demande à l’adresse {settings.contactEmail ?? "—"}.{" "}
            {settings.legalInfo ?? ""}
          </p>
          <p>
            <strong className="text-black">Données personnelles :</strong> les
            coordonnées collectées servent uniquement au traitement des commandes
            et du service client. Aucune vente de données. Demande de suppression :
            écrivez à {settings.contactEmail ?? "—"}.
          </p>
          <p>
            <strong className="text-black">Propriété intellectuelle :</strong> la
            marque NGOÀ, ses logos, visuels et textes sont protégés. Toute
            reproduction sans autorisation est interdite.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
