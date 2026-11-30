"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { useToast } from "@/components/ui/toast-provider";
import { ArrowRightIcon, CheckIcon, TruckIcon } from "@/components/ui/icons";
import { formatXAF } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validations/storefront";
import type { DeliveryZone } from "@/types/domain";

type Props = {
  zones: DeliveryZone[];
};

type Confirmation = {
  reference: string;
  totalXaf: number;
  deliveryFeeXaf: number;
  deliveryZone: string;
  estimatedDays: string;
};

export function CheckoutClient({ zones }: Props) {
  const { lines, subtotalXaf, hydrated, clear } = useCart();
  const toast = useToast();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const selectedZone = useMemo(
    () => zones.find((zone) => zone.id === zoneId) ?? zones[0] ?? null,
    [zones, zoneId],
  );

  const deliveryFee = selectedZone?.feeXaf ?? 0;
  const total = subtotalXaf + deliveryFee;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    setFormError(null);

    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: city.trim(),
      neighborhood: neighborhood.trim(),
      address: address.trim(),
      deliveryInstructions: deliveryInstructions.trim() || undefined,
      deliveryZoneId: zoneId,
      items: lines.map((line) => ({
        variantId: line.variantId,
        quantity: line.quantity,
      })),
    };

    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setFormError("Veuillez corriger les champs signalés.");
      return;
    }
    setErrors({});

    setStatus("loading");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => null)) as
        | ({ ok: true } & Confirmation)
        | { error?: string }
        | null;

      if (!response.ok || !data || !("ok" in data) || !data.ok) {
        throw new Error(
          data && "error" in data && data.error ? data.error : "request failed",
        );
      }

      const result = data as { ok: true } & Confirmation;
      try {
        window.sessionStorage.setItem("ngo-track-reference", result.reference);
      } catch {
        // sessionStorage unavailable
      }
      clear();
      setConfirmation({
        reference: result.reference,
        totalXaf: result.totalXaf,
        deliveryFeeXaf: result.deliveryFeeXaf,
        deliveryZone: result.deliveryZone,
        estimatedDays: result.estimatedDays,
      });
      setStatus("done");
      toast.push("Commande enregistrée. Nous vous appelons pour confirmer.", "success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setStatus("idle");
      const message =
        error instanceof Error && error.message !== "request failed"
          ? error.message
          : "Impossible d'enregistrer la commande. Réessayez.";
      setFormError(message);
    }
  }

  /* ------------------------------------------------------------ confirmation */
  if (confirmation) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-16 md:px-10 md:py-24">
        <div className="border border-line">
          <div className="border-b border-line bg-white px-6 py-6 flex items-center gap-3 md:px-10">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
              <CheckIcon className="h-4 w-4" />
            </span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em]">
              Commande confirmée
            </p>
          </div>

          <div className="px-6 py-10 text-center md:px-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-grey">
              Votre référence
            </p>
            <p className="mt-4 font-display text-[clamp(2.6rem,7vw,4.5rem)] leading-none tracking-[0.04em]">
              {confirmation.reference}
            </p>

            <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-grey">
              Gardez cette référence : nous vous appelons au numéro fourni pour
              confirmer la commande avant expédition.
            </p>

            <dl className="mx-auto mt-8 max-w-sm space-y-3 text-left text-[14px]">
              <div className="flex justify-between gap-4 border-b border-line pb-3">
                <dt className="text-grey">Total à payer à la livraison</dt>
                <dd className="font-semibold">{formatXAF(confirmation.totalXaf)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-3">
                <dt className="text-grey">Zone</dt>
                <dd className="font-semibold">{confirmation.deliveryZone}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-grey">Délai estimé</dt>
                <dd className="font-semibold">{confirmation.estimatedDays}</dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/order-tracking" className="btn btn-dark">
                Suivre ma commande
                <ArrowRightIcon />
              </Link>
              <Link href="/shop" className="btn btn-outline">
                Retour à la boutique
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ empty */
  if (hydrated && lines.length === 0) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-16 md:px-10 md:py-24">
        <div className="border border-line px-6 py-16 text-center">
          <p className="font-display text-[32px] leading-tight">
            Votre panier est vide.
          </p>
          <p className="mt-4 text-[15px] text-grey">
            Ajoutez une paire avant de passer commande.
          </p>
          <Link href="/shop" className="btn btn-dark mt-8">
            Découvrir la boutique
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ form */
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 md:px-10 md:py-16">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Étape finale</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">
          Paiement à la livraison
        </h1>
        <p className="mt-4 max-w-xl text-[15px] text-grey">
          Aucun paiement en ligne : vous réglez en espèces à la réception. Remplissez
          vos coordonnées, nous vous appelons pour confirmer.
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <form onSubmit={handleSubmit} noValidate>
          {formError && (
            <p
              role="alert"
              className="mb-6 border border-accent bg-accent/10 px-4 py-3 text-[14px] font-semibold text-accent-deep"
            >
              {formError}
            </p>
          )}

          <fieldset>
            <legend className="field-label">Coordonnées</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nom complet"
                id="fullName"
                value={fullName}
                onChange={setFullName}
                error={errors.fullName}
                autoComplete="name"
                placeholder="Ex. Jean Mballa"
              />
              <Field
                label="Téléphone"
                id="phone"
                value={phone}
                onChange={setPhone}
                error={errors.phone}
                type="tel"
                autoComplete="tel"
                placeholder="690 000 000"
              />
              <div className="sm:col-span-2">
                <Field
                  label="Email (optionnel)"
                  id="email"
                  value={email}
                  onChange={setEmail}
                  error={errors.email}
                  type="email"
                  autoComplete="email"
                  placeholder="votre@email.com"
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="mt-9">
            <legend className="field-label">Livraison</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Ville"
                id="city"
                value={city}
                onChange={setCity}
                error={errors.city}
                autoComplete="address-level2"
                placeholder="Douala"
              />
              <Field
                label="Quartier"
                id="neighborhood"
                value={neighborhood}
                onChange={setNeighborhood}
                error={errors.neighborhood}
                placeholder="Bonapriso"
              />
              <div className="sm:col-span-2">
                <Field
                  label="Adresse"
                  id="address"
                  value={address}
                  onChange={setAddress}
                  error={errors.address}
                  autoComplete="street-address"
                  placeholder="Rue, immeuble, repère..."
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="deliveryZoneId" className="field-label">
                  Zone de livraison
                </label>
                <select
                  id="deliveryZoneId"
                  value={zoneId}
                  onChange={(event) => setZoneId(event.target.value)}
                  aria-invalid={errors.deliveryZoneId ? "true" : undefined}
                  className="field"
                >
                  {zones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} · {formatXAF(zone.feeXaf)} · {zone.estimatedDays}
                    </option>
                  ))}
                </select>
                {errors.deliveryZoneId && (
                  <span className="field-error">{errors.deliveryZoneId}</span>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="deliveryInstructions" className="field-label">
                  Instructions (optionnel)
                </label>
                <textarea
                  id="deliveryInstructions"
                  value={deliveryInstructions}
                  onChange={(event) => setDeliveryInstructions(event.target.value)}
                  placeholder="Étage, personne à contacter, meilleur moment..."
                  className="field"
                />
                {errors.deliveryInstructions && (
                  <span className="field-error">{errors.deliveryInstructions}</span>
                )}
              </div>
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={status === "loading" || lines.length === 0}
            className="btn btn-dark mt-9 w-full sm:w-auto"
          >
            {status === "loading" ? "Enregistrement..." : "Confirmer la commande"}
            <ArrowRightIcon />
          </button>

          <p className="mt-5 flex items-center gap-2 text-[12px] text-grey">
            <CheckIcon className="h-4 w-4 text-accent" />
            Vos coordonnées servent uniquement à livrer et confirmer la commande.
          </p>
        </form>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-[24px] leading-none">Votre commande</h2>

            <ul className="mt-5 divide-y divide-line">
              {lines.map((line) => (
                <li key={line.variantId} className="flex justify-between gap-3 py-3 text-[14px]">
                  <span className="min-w-0">
                    <span className="block truncate">{line.name}</span>
                    <span className="mt-0.5 block text-[12px] text-grey">
                      {line.colorName} · {line.size} · ×{line.quantity}
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-semibold">
                    {formatXAF(line.unitPriceXaf * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2.5 border-t border-line pt-5 text-[14px]">
              <div className="flex justify-between gap-4">
                <dt className="text-grey">Sous-total</dt>
                <dd>{formatXAF(subtotalXaf)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-grey">Livraison ({selectedZone?.name ?? "zone"})</dt>
                <dd>{formatXAF(deliveryFee)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                Total
              </span>
              <span className="font-display text-[26px] leading-none">
                {formatXAF(total)}
              </span>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-grey">
              <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {selectedZone
                ? `Livraison ${selectedZone.estimatedDays.toLowerCase()} à ${selectedZone.name}.`
                : "Choisissez une zone de livraison."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? "true" : undefined}
        className="field"
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
