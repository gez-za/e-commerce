import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/supabase/guards";
import { createClient } from "@/lib/supabase/server";
import { storeSettingsSchema } from "@/lib/validations/admin";

const bodySchema = z.object({
  store: storeSettingsSchema,
  homepage: z.object({
    storyTitle: z.string().trim().max(160).nullable(),
    storyText: z.string().trim().max(2000).nullable(),
  }),
});

export async function POST(request: Request) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" },
      { status: 400 },
    );
  }

  const supabase = await createClient();

  const { error: storeError } = await supabase
    .from("store_settings")
    .upsert({ key: "store", value: parsed.data.store, updated_at: new Date().toISOString() });
  if (storeError) {
    return NextResponse.json({ error: storeError.message }, { status: 400 });
  }

  const { data: existingHome } = await supabase
    .from("store_settings")
    .select("value")
    .eq("key", "homepage")
    .maybeSingle();

  const homeValue = {
    ...((existingHome?.value as Record<string, unknown> | null) ?? {}),
    ...parsed.data.homepage,
  };

  const { error: homeError } = await supabase
    .from("store_settings")
    .upsert({ key: "homepage", value: homeValue, updated_at: new Date().toISOString() });
  if (homeError) {
    return NextResponse.json({ error: homeError.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
