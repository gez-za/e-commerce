import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/supabase/guards";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: Params) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  }

  const { id } = await params;
  let mode: string = "unsubscribe";
  try {
    const body = (await request.json()) as { mode?: string };
    if (body?.mode === "resubscribe") mode = "resubscribe";
  } catch {
    // default mode
  }

  const supabase = await createClient();
  const { error } = mode === "resubscribe"
    ? await supabase.from("newsletter_subscribers").update({ active: true }).eq("id", id)
    : await supabase.from("newsletter_subscribers").update({ active: false }).eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
