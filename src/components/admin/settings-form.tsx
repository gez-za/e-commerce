"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { storeSettingsSchema } from "@/lib/validations/admin";

type StoreFields = {
  storeName: string;
  announcement: string;
  contactPhone: string;
  contactEmail: string;
  whatsapp: string;
  addressLine: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  deliveryInfo: string;
  returnPolicy: string;
  legalInfo: string;
};

type HomepageFields = {
  storyTitle: string;
  storyText: string;
};

type Props = {
  store: StoreFields;
  homepage: HomepageFields;
};

function Field({
  id,
  label,
  value,
  onChange,
  textarea = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  textarea?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field min-h-[110px] text-sm"
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field text-sm"
        />
      )}
      {hint && <span className="mt-1 block text-[12px] text-grey">{hint}</span>}
    </div>
  );
}

export function SettingsForm({ store, homepage }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [storeFields, setStoreFields] = useState<StoreFields>(store);
  const [homeFields, setHomeFields] = useState<HomepageFields>(homepage);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function setStore(key: keyof StoreFields, value: string) {
    setStoreFields((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError(null);

    const parsed = storeSettingsSchema.safeParse({
      ...storeFields,
      announcement: storeFields.announcement || undefined,
      contactPhone: storeFields.contactPhone || undefined,
      contactEmail: storeFields.contactEmail || undefined,
      whatsapp: storeFields.whatsapp || undefined,
      addressLine: storeFields.addressLine || undefined,
      instagramUrl: storeFields.instagramUrl || undefined,
      facebookUrl: storeFields.facebookUrl || undefined,
      tiktokUrl: storeFields.tiktokUrl || undefined,
      heroTitle: storeFields.heroTitle || undefined,
      heroSubtitle: storeFields.heroSubtitle || undefined,
      aboutText: storeFields.aboutText || undefined,
      deliveryInfo: storeFields.deliveryInfo || undefined,
      returnPolicy: storeFields.returnPolicy || undefined,
      legalInfo: storeFields.legalInfo || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store: parsed.data,
          homepage: {
            storyTitle: homeFields.storyTitle.trim() || null,
            storyText: homeFields.storyText.trim() || null,
          },
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "save failed");
      toast.push("Paramètres enregistrés.", "success");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message !== "save failed"
          ? err.message
          : "Enregistrement impossible.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p
          role="alert"
          className="border border-accent bg-accent/10 px-4 py-3 text-[14px] font-semibold text-accent-deep"
        >
          {error}
        </p>
      )}

      <section className="border border-line bg-white p-5">
        <h2 className="font-display text-[22px] leading-none">Identité de la boutique</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field
            id="settings-storeName"
            label="Nom de la boutique"
            value={storeFields.storeName}
            onChange={(value) => setStore("storeName", value)}
          />
          <Field
            id="settings-announcement"
            label="Bandeau d'annonce"
            value={storeFields.announcement}
            onChange={(value) => setStore("announcement", value)}
            hint="Laisser vide pour masquer le bandeau."
          />
          <Field
            id="settings-contactPhone"
            label="Téléphone"
            value={storeFields.contactPhone}
            onChange={(value) => setStore("contactPhone", value)}
          />
          <Field
            id="settings-whatsapp"
            label="WhatsApp"
            value={storeFields.whatsapp}
            onChange={(value) => setStore("whatsapp", value)}
          />
          <Field
            id="settings-contactEmail"
            label="Email"
            value={storeFields.contactEmail}
            onChange={(value) => setStore("contactEmail", value)}
          />
          <Field
            id="settings-addressLine"
            label="Adresse"
            value={storeFields.addressLine}
            onChange={(value) => setStore("addressLine", value)}
          />
        </div>
      </section>

      <section className="border border-line bg-white p-5">
        <h2 className="font-display text-[22px] leading-none">Réseaux sociaux</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field
            id="settings-instagram"
            label="Instagram"
            value={storeFields.instagramUrl}
            onChange={(value) => setStore("instagramUrl", value)}
          />
          <Field
            id="settings-facebook"
            label="Facebook"
            value={storeFields.facebookUrl}
            onChange={(value) => setStore("facebookUrl", value)}
          />
          <Field
            id="settings-tiktok"
            label="TikTok"
            value={storeFields.tiktokUrl}
            onChange={(value) => setStore("tiktokUrl", value)}
          />
        </div>
      </section>

      <section className="border border-line bg-white p-5">
        <h2 className="font-display text-[22px] leading-none">Page d’accueil</h2>
        <div className="mt-5 grid gap-4">
          <Field
            id="settings-heroTitle"
            label="Titre principal"
            value={storeFields.heroTitle}
            onChange={(value) => setStore("heroTitle", value)}
          />
          <Field
            id="settings-heroSubtitle"
            label="Sous-titre principal"
            value={storeFields.heroSubtitle}
            onChange={(value) => setStore("heroSubtitle", value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="settings-storyTitle"
              label="Titre de la section maison"
              value={homeFields.storyTitle}
              onChange={(value) => setHomeFields((current) => ({ ...current, storyTitle: value }))}
            />
            <Field
              id="settings-storyText"
              label="Texte de la section maison"
              value={homeFields.storyText}
              onChange={(value) => setHomeFields((current) => ({ ...current, storyText: value }))}
            />
          </div>
        </div>
      </section>

      <section className="border border-line bg-white p-5">
        <h2 className="font-display text-[22px] leading-none">Textes de service</h2>
        <div className="mt-5 grid gap-4">
          <Field
            id="settings-about"
            label="À propos"
            value={storeFields.aboutText}
            onChange={(value) => setStore("aboutText", value)}
            textarea
          />
          <Field
            id="settings-delivery"
            label="Livraison"
            value={storeFields.deliveryInfo}
            onChange={(value) => setStore("deliveryInfo", value)}
            textarea
          />
          <Field
            id="settings-returns"
            label="Retours"
            value={storeFields.returnPolicy}
            onChange={(value) => setStore("returnPolicy", value)}
            textarea
          />
          <Field
            id="settings-legal"
            label="Mentions (complément)"
            value={storeFields.legalInfo}
            onChange={(value) => setStore("legalInfo", value)}
            textarea
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn btn-dark">
          {saving ? "Enregistrement..." : "Enregistrer les paramètres"}
        </button>
      </div>
    </form>
  );
}
