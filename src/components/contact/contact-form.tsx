"use client";

import { useState, type FormEvent } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { contactSchema } from "@/lib/validations/storefront";

export function ContactForm() {
  const toast = useToast();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading" || status === "done") return;
    setFormError(null);

    const parsed = contactSchema.safeParse({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      message: message.trim(),
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});

    setStatus("loading");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "request failed");
      }
      setStatus("done");
      toast.push("Message envoyé. Nous vous répondons rapidement.", "success");
    } catch (error) {
      setStatus("idle");
      setFormError(
        error instanceof Error && error.message !== "request failed"
          ? error.message
          : "Impossible d'envoyer le message. Réessayez.",
      );
    }
  }

  if (status === "done") {
    return (
      <div className="border border-accent bg-accent/10 px-6 py-10">
        <p className="font-display text-[28px] leading-tight">Message envoyé.</p>
        <p className="mt-3 text-[15px] text-grey">
          Merci {fullName.split(" ")[0] ?? ""} : l’équipe vous répond sous 24 h
          ouvrées, par téléphone ou par email.
        </p>
        <button
          type="button"
          onClick={() => {
            setFullName("");
            setPhone("");
            setEmail("");
            setMessage("");
            setStatus("idle");
          }}
          className="btn btn-outline btn-sm mt-7"
        >
          Écrire un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <p
          role="alert"
          className="mb-6 border border-accent bg-accent/10 px-4 py-3 text-[14px] font-semibold text-accent-deep"
        >
          {formError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Nom complet
          </label>
          <input
            id="contact-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            autoComplete="name"
            placeholder="Ex. Jean Mballa"
            aria-invalid={errors.fullName ? "true" : undefined}
            className="field"
          />
          {errors.fullName && <span className="field-error">{errors.fullName}</span>}
        </div>
        <div>
          <label htmlFor="contact-phone" className="field-label">
            Téléphone
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            placeholder="690 000 000"
            aria-invalid={errors.phone ? "true" : undefined}
            className="field"
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-email" className="field-label">
            Email (optionnel)
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="votre@email.com"
            aria-invalid={errors.email ? "true" : undefined}
            className="field"
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="field-label">
            Message
          </label>
          <textarea
            id="contact-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Votre question, la référence de commande si besoin..."
            aria-invalid={errors.message ? "true" : undefined}
            className="field"
          />
          {errors.message && <span className="field-error">{errors.message}</span>}
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn btn-dark mt-7 w-full sm:w-auto"
      >
        {status === "loading" ? "Envoi..." : "Envoyer le message"}
      </button>
    </form>
  );
}
