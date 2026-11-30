import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { trackOrderSchema } from "@/lib/validations/storefront";
import { normalizePhone } from "@/lib/utils";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`track:${ip}`, 15, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez plus tard." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = trackOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Formulaire invalide." },
      { status: 400 },
    );
  }

  const phone = normalizePhone(parsed.data.phone);
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("track_order", {
    p_reference: parsed.data.reference,
    p_phone: phone ?? parsed.data.phone,
  });

  if (error) {
    console.error("track_order:", error.message);
    return NextResponse.json(
      { error: "Service indisponible. Réessayez plus tard." },
      { status: 500 },
    );
  }

  return NextResponse.json(data ?? { found: false });
}
