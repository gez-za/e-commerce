"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewsletterActions({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/newsletter/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: active ? "unsubscribe" : "resubscribe" }),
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
    <span>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className="border border-line px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-black disabled:opacity-50"
      >
        {busy ? "..." : active ? "Désabonner" : "Réactiver"}
      </button>
      {error && <span className="mt-1 block text-[11px] text-accent-deep">{error}</span>}
    </span>
  );
}
