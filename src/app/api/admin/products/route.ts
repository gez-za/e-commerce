import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/supabase/guards";
import { createClient } from "@/lib/supabase/server";
import { insertProductCascade, productSaveSchema } from "@/lib/server/product-save";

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

  const parsed = productSaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const id = await insertProductCascade(supabase, parsed.data);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
