import { createClient } from "@/lib/supabase/server";

export type AdminContext = {
  userId: string;
  email: string;
};

/**
 * Server-side authorization: verifies the Supabase session AND the admin role.
 * Returns null when the caller is not the store owner.
 */
export async function getAdminContext(): Promise<AdminContext | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") return null;

  return { userId: user.id, email: user.email ?? "" };
}
