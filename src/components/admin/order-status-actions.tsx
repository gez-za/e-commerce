"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OrderStatus } from "@/types/domain";

type Props = {
  orderId: string;
  status: OrderStatus;
};

const NEXT_STEPS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }[]>> = {
  pending: [
    { status: "confirmed", label: "Confirmer la commande" },
    { status: "cancelled", label: "Annuler" },
  ],
  confirmed: [
    { status: "preparing", label: "Mettre en préparation" },
    { status: "cancelled", label: "Annuler" },
  ],
  preparing: [
    { status: "shipped", label: "Marquer expédiée" },
    { status: "cancelled", label: "Annuler" },
  ],
  shipped: [{ status: "delivered", label: "Marquer livrée et payée" }],
};

export function OrderStatusActions({ orderId, status }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const steps = NEXT_STEPS[status] ?? [];

  async function transition(target: OrderStatus) {
    if (busy) return;
    setError(null);
    setBusy(target);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: target, note: note.trim() || undefined }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(data?.error ?? "transition failed");
      }
      setNote("");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message !== "transition failed"
          ? err.message
          : "Mise à jour impossible.",
      );
    } finally {
      setBusy(null);
    }
  }

  if (steps.length === 0) {
    return (
      <p className="text-[13px] text-grey">
        {status === "delivered"
          ? "Commande terminée, paiement encaissé."
          : "Aucune action disponible."}
      </p>
    );
  }

  return (
    <div>
      <label htmlFor="order-note" className="field-label">
        Note interne (optionnel)
      </label>
      <input
        id="order-note"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Ex. appelé, livraison demain matin"
        maxLength={300}
        className="field h-11 text-sm"
      />

      <div className="mt-4 flex flex-wrap gap-3">
        {steps.map((step) => (
          <button
            key={step.status}
            type="button"
            disabled={busy !== null}
            onClick={() => transition(step.status)}
            className={
              step.status === "cancelled"
                ? "btn btn-outline btn-sm border-accent text-accent-deep hover:bg-accent hover:text-white"
                : step.status === "delivered"
                  ? "btn btn-dark btn-sm"
                  : "btn btn-outline btn-sm"
            }
          >
            {busy === step.status ? "..." : step.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-[13px] font-semibold text-accent-deep">
          {error}
        </p>
      )}
    </div>
  );
}
