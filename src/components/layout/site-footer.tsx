import Link from "next/link";
import { getDeliveryZones, getStoreSettings } from "@/lib/queries/store";
import { formatXAF } from "@/lib/utils";

const SHOP_LINKS = [
  { href: "/shop", label: "Toute la boutique" },
  { href: "/collections", label: "Collections" },
  { href: "/shop?sort=newest", label: "Nouveautés" },
  { href: "/shop?sort=popular", label: "Meilleures ventes" },
];

const SERVICE_LINKS = [
  { href: "/order-tracking", label: "Suivre ma commande" },
  { href: "/contact", label: "Nous contacter" },
  { href: "/informations", label: "Livraison et retours" },
  { href: "/informations#paiement", label: "Paiement" },
];

const HOUSE_LINKS = [
  { href: "/about", label: "Notre histoire" },
  { href: "/informations#mentions", label: "Mentions légales" },
  { href: "/admin/login", label: "Administration" },
];

export async function SiteFooter() {
  const [settings, zones] = await Promise.all([getStoreSettings(), getDeliveryZones()]);

  return (
    <footer className="bg-black text-white">
      <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-16 md:px-10 md:pt-24">
        <div className="grid gap-12 border-b border-line-dark pb-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-[40px] leading-none md:text-[56px]">
              NGOÀ
            </p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.5em] text-grey-dark-bg">
              Footwear
            </p>
            <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-grey-dark-bg">
              Sneakers premium conçues pour celles et ceux qui avancent avec
              exigence. Séries limitées, livraison dans tout le Cameroun.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
                >
                  Instagram
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
                >
                  Facebook
                </a>
              )}
              {settings.tiktokUrl && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
                >
                  TikTok
                </a>
              )}
            </div>
          </div>

          <nav aria-label="Boutique">
            <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
              Boutique
            </h2>
            <ul className="space-y-3">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-underline text-[14px] text-grey-dark-bg transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Service client">
            <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
              Service client
            </h2>
            <ul className="space-y-3">
              {SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-underline text-[14px] text-grey-dark-bg transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {zones.length > 0 && (
              <ul className="mt-6 space-y-2 text-[12px] text-grey">
                {zones.map((zone) => (
                  <li key={zone.id} className="flex items-baseline justify-between gap-3">
                    <span>{zone.name}</span>
                    <span className="whitespace-nowrap text-grey-dark-bg">
                      {zone.estimatedDays} · {formatXAF(zone.feeXaf)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </nav>

          <div>
            <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
              Contact
            </h2>
            <ul className="space-y-3 text-[14px] text-grey-dark-bg">
              {settings.contactPhone && (
                <li>
                  <a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="link-underline">
                    {settings.contactPhone}
                  </a>
                </li>
              )}
              {settings.contactEmail && (
                <li>
                  <a href={`mailto:${settings.contactEmail}`} className="link-underline">
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings.addressLine && <li>{settings.addressLine}</li>}
            </ul>
            <ul className="mt-6 space-y-3">
              {HOUSE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-underline text-[14px] text-grey-dark-bg transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-7 text-[11px] uppercase tracking-[0.16em] text-grey md:flex-row md:items-center md:justify-between">
          <p>© 2026 {settings.storeName}. Tous droits réservés.</p>
          <p className="text-grey-dark-bg">Paiement à la livraison · Cameroun</p>
        </div>
      </div>
    </footer>
  );
}
