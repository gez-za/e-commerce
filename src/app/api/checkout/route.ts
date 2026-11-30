import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validations/storefront";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`checkout:${ip}`, 12, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans une heure." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Formulaire invalide." },
      { status: 400 },
    );
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("place_order", {
    p_payload: parsed.data,
  });

  if (error || !data) {
    console.error("place_order:", error?.message ?? "no data");
    const message =
      error?.message?.replace(/^postgrest error:\s*/i, "") ??
      "Impossible de créer la commande.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const result = data as {
    reference: string;
    subtotalXaf: number;
    deliveryFeeXaf: number;
    totalXaf: number;
    deliveryZone: string;
    estimatedDays: string;
  };

  return NextResponse.json({ ok: true, ...result });
}
