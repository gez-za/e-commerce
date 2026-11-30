"use client";

import { useState, type FormEvent } from "react";
import { newsletterSchema } from "@/lib/validations/storefront";
import { useToast } from "@/components/ui/toast-provider";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading" || status === "done") return;

    const parsed = newsletterSchema.safeParse({ email: email.trim() });
    if (!parsed.success) {
      setError("Saisissez une adresse e-mail valide.");
      return;
    }

    setStatus("loading");
    setError(null);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data.email }),
      });
      if (!response.ok) throw new Error("request failed");

      setStatus("done");
      setEmail("");
      toast.push("Inscription confirmée. À bientôt dans votre boîte mail.", "success");
    } catch {
      setStatus("idle");
      setError("Impossible de vous inscrire pour le moment. Réessayez.");
    }
  }

  return (
    <section className="border-t border-line-dark bg-black text-white">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:px-10 md:py-24">
        <div>
          <p className="eyebrow text-accent">La lettre</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.02]">
            Un accès prioritaire aux séries limitées.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-grey-dark-bg">
            Nouveaux coloris, drops annoncés, invitations privées. Une lettre par
            mois, désinscription en un clic.
          </p>
        </div>

        <div>
          {status === "done" ? (
            <p className="border border-accent bg-accent/10 px-6 py-5 text-[14px] font-semibold text-white">
              Merci, votre inscription est confirmée.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Adresse e-mail
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={error ? "true" : undefined}
                  className="h-[52px] w-full min-w-0 flex-1 border border-line-dark bg-transparent px-4 text-[15px] text-white placeholder:text-grey transition-colors focus:border-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="btn btn-light h-[52px] shrink-0"
                >
                  {status === "loading" ? "Envoi..." : "S'inscrire"}
                </button>
              </div>
              {error && <span className="field-error text-accent">{error}</span>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
