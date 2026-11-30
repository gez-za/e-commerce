"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import { formatXAF, formatDateTime } from "@/lib/utils";
import { trackOrderSchema } from "@/lib/validations/storefront";
import type { OrderStatus } from "@/types/domain";

type TrackedItem = {
  name: string;
  size: string | null;
  color: string | null;
  quantity: number;
  image: string | null;
  lineTotalXaf: number;
};

type TrackedOrder = {
  found: true;
  reference: string;
  status: OrderStatus;
  createdAt: string;
  paymentStatus: string;
  subtotalXaf: number;
  deliveryFeeXaf: number;
  totalXaf: number;
  city: string;
  neighborhood: string;
  deliveryZone: string | null;
  estimatedDays: string | null;
  items: TrackedItem[];
};

const STATUS_STEPS: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "Reçue" },
  { key: "confirmed", label: "Confirmée" },
  { key: "preparing", label: "En préparation" },
  { key: "shipped", label: "Expédiée" },
  { key: "delivered", label: "Livrée" },
];

const STATUS_ORDER: Record<OrderStatus, number> = {
  pending: 0,
  confirmed: 1,
  preparing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: -1,
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente de confirmation",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export function OrderTrackingClient() {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // sessionStorage can only be read after hydration; defer one frame to
    // avoid a synchronous cascading render.
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = window.sessionStorage.getItem("ngo-track-reference");
        if (saved) setReference(saved);
      } catch {
        // sessionStorage unavailable
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    setFormError(null);
    setNotFound(false);

    const parsed = trackOrderSchema.safeParse({
      reference: reference.trim().toUpperCase(),
      phone: phone.trim(),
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
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => null)) as
        | TrackedOrder
        | { found: false }
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(
          data && "error" in data && data.error ? data.error : "request failed",
        );
      }

      if (data && "found" in data && data.found) {
        setOrder(data as TrackedOrder);
      } else {
        setOrder(null);
        setNotFound(true);
      }
    } catch (error) {
      setFormError(
        error instanceof Error && error.message !== "request failed"
          ? error.message
          : "Service indisponible. Réessayez plus tard.",
      );
    } finally {
      setStatus("idle");
    }
  }

  return (
    <div className="mx-auto max-w-[860px] px-5 py-10 md:px-10 md:py-16">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Suivi</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">
          Où en est ma commande ?
        </h1>
        <p className="mt-4 max-w-lg text-[15px] text-grey">
          Saisissez la référence reçue après validation et le numéro de téléphone
          utilisé lors de la commande.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="mt-9 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="track-reference" className="field-label">
            Référence
          </label>
          <input
            id="track-reference"
            value={reference}
            onChange={(event) => setReference(event.target.value.toUpperCase())}
            placeholder="NGO-4K7PM2"
            autoComplete="off"
            aria-invalid={errors.reference ? "true" : undefined}
            className="field font-semibold tracking-[0.12em]"
          />
          {errors.reference && <span className="field-error">{errors.reference}</span>}
        </div>
        <div>
          <label htmlFor="track-phone" className="field-label">
            Téléphone
          </label>
          <input
            id="track-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="690 000 000"
            autoComplete="tel"
            aria-invalid={errors.phone ? "true" : undefined}
            className="field"
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-dark h-[52px]"
        >
          {status === "loading" ? "Recherche..." : "Suivre"}
        </button>
      </form>

      {formError && (
        <p role="alert" className="mt-5 border border-accent bg-accent/10 px-4 py-3 text-[14px] font-semibold text-accent-deep">
          {formError}
        </p>
      )}

      {notFound && (
        <div className="mt-10 border border-line px-6 py-12 text-center">
          <p className="font-display text-[26px]">Aucune commande trouvée.</p>
          <p className="mx-auto mt-3 max-w-md text-[14px] text-grey">
            Vérifiez la référence et le numéro de téléphone. Une question ?
            Contactez-nous, nous retrouvons votre commande.
          </p>
          <Link href="/contact" className="btn btn-outline mt-7">
            Nous contacter
          </Link>
        </div>
      )}

      {order && (
        <div className="mt-12 border border-line">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-6 py-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-grey">
                Commande
              </p>
              <p className="font-display text-[26px] leading-none">{order.reference}</p>
            </div>
            <span
              className={
                order.status === "delivered"
                  ? "bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
                  : order.status === "cancelled"
                    ? "bg-accent px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
                    : "border border-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
              }
            >
              {STATUS_LABELS[order.status]}
            </span>
          </div>

          <div className="px-6 py-8">
            {order.status !== "cancelled" && (
              <ol className="flex flex-col gap-0 sm:flex-row sm:items-start sm:justify-between">
                {STATUS_STEPS.map((step, index) => {
                  const reached =
                    STATUS_ORDER[order.status] >= STATUS_ORDER[step.key];
                  return (
                    <li
                      key={step.key}
                      className="relative flex flex-1 items-start gap-3 sm:block"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-black bg-black text-[10px] font-bold text-white sm:relative sm:mb-3">
                        {reached ? "✓" : index + 1}
                      </span>
                      {index < STATUS_STEPS.length - 1 && (
                        <span
                          className={`absolute top-2.5 left-5 h-0.5 w-[calc(100%-1rem)] sm:top-2.5 sm:left-6 sm:w-[calc(100%-1.5rem)] ${
                            STATUS_ORDER[order.status] > STATUS_ORDER[step.key]
                              ? "bg-black"
                              : "bg-line"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-[0.1em] sm:text-[12px] ${
                          reached ? "text-black" : "text-grey-soft"
                        }`}
                      >
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            {order.status === "cancelled" && (
              <p className="text-[15px] text-grey">
                Cette commande a été annulée. Contactez-nous pour plus de détails.
              </p>
            )}

            <div className="mt-9 grid gap-8 border-t border-line pt-7 sm:grid-cols-2">
              <dl className="space-y-3 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Livrée à</dt>
                  <dd className="text-right font-semibold">
                    {order.neighborhood}, {order.city}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Zone</dt>
                  <dd className="text-right font-semibold">
                    {order.deliveryZone ?? "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Délai estimé</dt>
                  <dd className="text-right font-semibold">
                    {order.estimatedDays ?? "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Commandée le</dt>
                  <dd className="text-right font-semibold">
                    {formatDateTime(order.createdAt)}
                  </dd>
                </div>
              </dl>

              <dl className="space-y-3 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Sous-total</dt>
                  <dd>{formatXAF(order.subtotalXaf)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Livraison</dt>
                  <dd>{formatXAF(order.deliveryFeeXaf)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-line pt-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                    Total
                  </dt>
                  <dd className="font-semibold">{formatXAF(order.totalXaf)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-grey">Paiement</dt>
                  <dd className="font-semibold">
                    {order.paymentStatus === "paid" ? "Payée" : "À la livraison"}
                  </dd>
                </div>
              </dl>
            </div>

            <ul className="mt-7 border-t border-line">
              {order.items.map((item, index) => (
                <li
                  key={`${item.name}-${index}`}
                  className="flex items-center justify-between gap-4 border-b border-line py-3.5 text-[14px]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{item.name}</span>
                    <span className="text-[12px] text-grey">
                      {item.color ?? ""} {item.size ? `· ${item.size}` : ""} · ×
                      {item.quantity}
                    </span>
                  </span>
                  <span className="whitespace-nowrap">
                    {formatXAF(item.lineTotalXaf)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {!order && !notFound && (
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-[13px] text-grey">
          <span className="flex items-center gap-2">
            <ArrowRightIcon className="h-4 w-4 text-accent" />
            Référence au format NGO-XXXXXX
          </span>
          <span>Une question ? Écrivez-nous depuis la page contact.</span>
        </div>
      )}
    </div>
  );
}
