import { createPublicClient } from "@/lib/supabase/public";
import type { DeliveryZone, HomepageSettings, StoreSettings } from "@/types/domain";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: "NGOÀ FOOTWEAR",
  announcement: "Livraison offerte à Douala dès 60 000 FCFA",
  contactPhone: "+237 690 000 000",
  contactEmail: "contact@ngoa-footwear.cm",
  whatsapp: null,
  addressLine: "Bonapriso, Douala, Cameroun",
  instagramUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  heroTitle: "Marchez avec intention.",
  heroSubtitle:
    "Sneakers premium, éditions limitées, livrées dans tout le Cameroun.",
  aboutText: null,
  deliveryInfo: null,
  returnPolicy: null,
  legalInfo: null,
};

const DEFAULT_HOMEPAGE: HomepageSettings = {
  featuredCollectionSlug: null,
  storyTitle: "Une maison camerounaise",
  storyText:
    "NGOÀ FOOTWEAR habille les pas avec exigence : matières choisies, séries limitées, finitions irréprochables.",
};

function asRecord<T>(value: unknown): T | null {
  return value && typeof value === "object" ? (value as T) : null;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("store_settings")
      .select("value")
      .eq("key", "store")
      .maybeSingle();
    const stored = asRecord<Partial<StoreSettings>>(data?.value);
    return { ...DEFAULT_STORE_SETTINGS, ...(stored ?? {}) };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function getHomepageSettings(): Promise<HomepageSettings> {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("store_settings")
      .select("value")
      .eq("key", "homepage")
      .maybeSingle();
    const stored = asRecord<Partial<HomepageSettings>>(data?.value);
    return { ...DEFAULT_HOMEPAGE, ...(stored ?? {}) };
  } catch {
    return DEFAULT_HOMEPAGE;
  }
}

export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("delivery_zones")
    .select("*")
    .eq("active", true)
    .order("position", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    feeXaf: row.fee_xaf,
    estimatedDays: row.estimated_days,
    active: row.active,
    position: row.position,
  }));
}
