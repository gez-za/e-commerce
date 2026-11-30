import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

/**
 * Public (cookie-less) client for storefront reads.
 * Keeps pages cacheable / revalidatable instead of forcing dynamic rendering.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Configuration Supabase manquante (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY)");
  }
  return createSupabaseClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: { "x-client-info": "ngoa-storefront" },
    },
  });
}
