import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_STORE_SETTINGS, getHomepageSettings } from "@/lib/queries/store";

export const metadata: Metadata = { title: "Paramètres | Administration" };

type StoreRow = { value: Record<string, unknown> };

export default async function AdminSettingsPage() {
  const supabase = await createClient();

  const [{ data: storeRow }, homepage] = await Promise.all([
    supabase.from("store_settings").select("value").eq("key", "store").maybeSingle(),
    getHomepageSettings(),
  ]);

  const stored = (storeRow as StoreRow | null)?.value ?? {};
  const merged = { ...DEFAULT_STORE_SETTINGS, ...stored };

  const store = {
    storeName: String(merged.storeName ?? ""),
    announcement: merged.announcement ?? "",
    contactPhone: merged.contactPhone ?? "",
    contactEmail: merged.contactEmail ?? "",
    whatsapp: merged.whatsapp ?? "",
    addressLine: merged.addressLine ?? "",
    instagramUrl: merged.instagramUrl ?? "",
    facebookUrl: merged.facebookUrl ?? "",
    tiktokUrl: merged.tiktokUrl ?? "",
    heroTitle: merged.heroTitle ?? "",
    heroSubtitle: merged.heroSubtitle ?? "",
    aboutText: merged.aboutText ?? "",
    deliveryInfo: merged.deliveryInfo ?? "",
    returnPolicy: merged.returnPolicy ?? "",
    legalInfo: merged.legalInfo ?? "",
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Configuration</p>
        <h1 className="mt-2 font-display text-[36px] leading-none">Paramètres</h1>
      </header>

      <SettingsForm
        store={store}
        homepage={{
          storyTitle: homepage.storyTitle ?? "",
          storyText: homepage.storyText ?? "",
        }}
      />
    </div>
  );
}
