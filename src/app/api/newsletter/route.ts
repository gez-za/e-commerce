import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { newsletterSchema } from "@/lib/validations/storefront";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`newsletter:${ip}`, 10, 60 * 60 * 1000)) {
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

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
  }

  const supabase = createPublicClient();
  // Plain insert: `ON CONFLICT` would require a public SELECT policy on this
  // table (subscriber emails stay private), so unique violations are handled
  // here as "already subscribed".
  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert({ email: parsed.data.email, source: "site" });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ ok: true });
    }
    console.error("newsletter insert:", error.message);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre inscription." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
