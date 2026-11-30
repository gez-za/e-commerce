"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MessageActions({ id, handled }: { id: string; handled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handled: !handled }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "failed");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error && err.message !== "failed" ? err.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="text-right">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className="border border-line px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-black disabled:opacity-50"
      >
        {busy ? "..." : handled ? "Rouvrir" : "Traité"}
      </button>
      {error && <span className="mt-1 block text-[11px] text-accent-deep">{error}</span>}
    </span>
  );
}
