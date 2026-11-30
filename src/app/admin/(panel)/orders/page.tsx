import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatXAF, truncate } from "@/lib/utils";
import type { OrderStatus } from "@/types/domain";

export const metadata = { title: "Commandes | Administration" };

type OrderRow = {
  id: string;
  reference: string;
  status: OrderStatus;
  payment_status: string;
  total_xaf: number;
  created_at: string;
  city: string;
  customers: { full_name: string; phone: string } | null;
};

const STATUSES: { value: string; label: string }[] = [
  { value: "", label: "Toutes" },
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmées" },
  { value: "preparing", label: "Préparation" },
  { value: "shipped", label: "Expédiées" },
  { value: "delivered", label: "Livrées" },
  { value: "cancelled", label: "Annulées" },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "Préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

type Props = { searchParams: Promise<{ status?: string }> };

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status } = await searchParams;
  const active = status && STATUS_LABELS[status as OrderStatus] ? status : "";

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select(
      "id, reference, status, payment_status, total_xaf, created_at, city, customers(full_name, phone)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (active) query = query.eq("status", active);

  const { data, error } = await query;
  if (error) {
    return (
      <div className="border border-line bg-white p-8">
        <p className="font-display text-[24px]">Erreur de chargement.</p>
        <p className="mt-2 text-[14px] text-grey">{error.message}</p>
      </div>
    );
  }

  const orders = (data ?? []) as unknown as OrderRow[];

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Ventes</p>
        <h1 className="mt-2 font-display text-[36px] leading-none">Commandes</h1>
      </header>

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((item) => {
          const href = item.value ? `/admin/orders?status=${item.value}` : "/admin/orders";
          const isActive = active === item.value;
          return (
            <Link
              key={item.value}
              href={href}
              className={
                isActive
                  ? "border border-accent bg-accent px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
                  : "border border-line bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-grey transition-colors hover:border-black hover:text-black"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="overflow-x-auto border border-line bg-white">
        {orders.length === 0 ? (
          <p className="px-6 py-14 text-center text-[14px] text-grey">
            Aucune commande dans cette vue.
          </p>
        ) : (
          <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-black bg-white">
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Référence
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Client
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Ville
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Date
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Total
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line last:border-0 hover:bg-accent/5">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="link-underline font-semibold"
                    >
                      {order.reference}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block font-semibold">
                      {truncate(order.customers?.full_name ?? "—", 26)}
                    </span>
                    <span className="text-[13px] text-grey">
                      {order.customers?.phone ?? ""}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-grey">{order.city}</td>
                  <td className="px-5 py-4 text-grey">{formatDateTime(order.created_at)}</td>
                  <td className="px-5 py-4 font-semibold">{formatXAF(order.total_xaf)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        order.status === "pending"
                          ? "border border-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-deep"
                          : order.status === "cancelled"
                            ? "bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                            : "bg-black px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                      }
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
