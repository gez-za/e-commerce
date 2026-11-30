import Link from "next/link";
import { formatDateTime, formatXAF, truncate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/types/domain";

export const metadata = { title: "Tableau de bord | Administration" };

type Stats = {
  orders: {
    totalOrders: number;
    pendingOrders: number;
    confirmedOrders: number;
    preparingOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    orderedRevenueXaf: number;
    collectedRevenueXaf: number;
    awaitingPaymentXaf: number;
  };
  customers: number;
  products: number;
  publishedProducts: number;
  lowStock: number;
  outOfStock: number;
  newsletter: number;
  recentOrders: {
    id: string;
    reference: string;
    status: OrderStatus;
    totalXaf: number;
    createdAt: string;
    customerName: string;
    city: string;
  }[];
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "Préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_admin_stats");

  if (error || !data) {
    return (
      <div className="border border-line bg-white p-8">
        <p className="font-display text-[24px]">Statistiques indisponibles.</p>
        <p className="mt-3 text-[14px] text-grey">
          {error?.message ?? "Rechargez la page."}
        </p>
      </div>
    );
  }

  const stats = data as unknown as Stats;
  const orders = stats.orders;

  const cards = [
    { label: "CA commandé", value: formatXAF(orders.orderedRevenueXaf), alert: false },
    { label: "CA encaissé", value: formatXAF(orders.collectedRevenueXaf), alert: false },
    { label: "En attente de paiement", value: formatXAF(orders.awaitingPaymentXaf), alert: false },
    { label: "Commandes en attente", value: String(orders.pendingOrders), alert: orders.pendingOrders > 0 },
    { label: "Produits publiés", value: `${stats.publishedProducts}/${stats.products}`, alert: false },
    { label: "Stock faible", value: String(stats.lowStock), alert: stats.lowStock > 0 },
    { label: "Ruptures", value: String(stats.outOfStock), alert: stats.outOfStock > 0 },
    { label: "Abonnés newsletter", value: String(stats.newsletter), alert: false },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Pilotage</p>
          <h1 className="mt-2 font-display text-[36px] leading-none">
            Tableau de bord
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/orders?status=pending" className="btn btn-outline btn-sm">
            {orders.pendingOrders} en attente
          </Link>
          <Link href="/admin/products/new" className="btn btn-dark btn-sm">
            Nouveau produit
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={
              card.alert
                ? "border border-accent bg-accent/10 p-5"
                : "border border-line bg-white p-5"
            }
          >
            <p
              className={
                card.alert
                  ? "text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-deep"
                  : "text-[10px] font-semibold uppercase tracking-[0.16em] text-grey"
              }
            >
              {card.label}
            </p>
            <p className="mt-3 font-display text-[26px] leading-none">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="border border-line bg-white">
        <div className="flex items-center justify-between border-b border-black bg-white px-5 py-4">
          <h2 className="font-display text-[22px] leading-none">Commandes récentes</h2>
          <Link
            href="/admin/orders"
            className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em]"
          >
            Tout voir
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="px-5 py-10 text-center text-[14px] text-grey">
            Aucune commande pour l’instant.
          </p>
        ) : (
          <ul>
            {stats.recentOrders.map((order) => (
              <li key={order.id} className="border-b border-line last:border-0">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-accent/5"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold">{order.reference}</p>
                    <p className="mt-0.5 text-[13px] text-grey">
                      {truncate(order.customerName, 24)} · {order.city} ·{" "}
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[13px] font-semibold">
                      {formatXAF(order.totalXaf)}
                    </span>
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
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
