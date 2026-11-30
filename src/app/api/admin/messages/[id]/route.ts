import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/supabase/guards";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({ handled: z.boolean() });

export async function PATCH(request: Request, { params }: Params) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_messages")
    .update({ handled: parsed.data.handled })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
