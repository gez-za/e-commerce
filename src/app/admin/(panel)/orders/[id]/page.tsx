import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusActions } from "@/components/admin/order-status-actions";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatPhone, formatXAF } from "@/lib/utils";
import type { OrderStatus } from "@/types/domain";

export const metadata = { title: "Commande | Administration" };

type OrderDetail = {
  id: string;
  reference: string;
  status: OrderStatus;
  payment_status: string;
  payment_method: string;
  subtotal_xaf: number;
  delivery_fee_xaf: number;
  total_xaf: number;
  city: string;
  neighborhood: string;
  address: string;
  delivery_instructions: string | null;
  phone: string;
  email: string | null;
  admin_note: string | null;
  cancelled_reason: string | null;
  created_at: string;
  confirmed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  customers: { full_name: string; phone: string; email: string | null } | null;
  delivery_zones: { name: string; estimated_days: string } | null;
};

type OrderItemRow = {
  id: string;
  product_name: string;
  product_slug: string | null;
  variant_size: string | null;
  variant_color: string | null;
  sku: string | null;
  unit_price_xaf: number;
  quantity: number;
  line_total_xaf: number;
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente de confirmation",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `id, reference, status, payment_status, payment_method, subtotal_xaf, delivery_fee_xaf,
       total_xaf, city, neighborhood, address, delivery_instructions, phone, email,
       admin_note, cancelled_reason, created_at, confirmed_at, shipped_at, delivered_at,
       customers(full_name, phone, email),
       delivery_zones(name, estimated_days)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !order) notFound();

  const { data: items } = await supabase
    .from("order_items")
    .select(
      "id, product_name, product_slug, variant_size, variant_color, sku, unit_price_xaf, quantity, line_total_xaf",
    )
    .eq("order_id", id)
    .order("id");

  const detail = order as unknown as OrderDetail;
  const orderItems = (items ?? []) as unknown as OrderItemRow[];
  const customerName = detail.customers?.full_name ?? "—";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-grey"
          >
            ← Commandes
          </Link>
          <h1 className="mt-3 font-display text-[40px] leading-none">
            {detail.reference}
          </h1>
          <p className="mt-3 text-[13px] text-grey">
            Créée le {formatDateTime(detail.created_at)}
          </p>
        </div>
        <span
          className={
            detail.status === "pending"
              ? "border border-accent px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-deep"
              : detail.status === "cancelled"
                ? "bg-accent px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
                : "bg-black px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
          }
        >
          {STATUS_LABELS[detail.status]}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="border border-line bg-white">
            <h2 className="border-b border-black bg-white px-5 py-4 font-display text-[22px] leading-none">
              Articles
            </h2>
            <ul>
              {orderItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold">{item.product_name}</p>
                    <p className="mt-0.5 text-[13px] text-grey">
                      {item.variant_color ?? ""}
                      {item.variant_size ? ` · Taille ${item.variant_size}` : ""} · ×
                      {item.quantity}
                      {item.sku ? ` · ${item.sku}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[14px] font-semibold">
                      {formatXAF(item.line_total_xaf)}
                    </p>
                    <p className="text-[12px] text-grey">
                      {formatXAF(item.unit_price_xaf)} / unité
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-2.5 border-t border-line px-5 py-4 text-[14px]">
              <div className="flex justify-between">
                <span className="text-grey">Sous-total</span>
                <span>{formatXAF(detail.subtotal_xaf)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-grey">Livraison</span>
                <span>{formatXAF(detail.delivery_fee_xaf)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-2.5 font-semibold">
                <span>Total</span>
                <span>{formatXAF(detail.total_xaf)}</span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="text-grey">Paiement</span>
                <span>
                  {detail.payment_status === "paid"
                    ? "Encaissé"
                    : "À la livraison (non encaissé)"}
                </span>
              </div>
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Livraison</h2>
            <div className="mt-4 grid gap-4 text-[14px] sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Client
                </p>
                <p className="mt-1 font-semibold">{customerName}</p>
                <p className="text-grey">{formatPhone(detail.phone)}</p>
                {detail.email && <p className="text-grey">{detail.email}</p>}
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Adresse
                </p>
                <p className="mt-1 font-semibold">
                  {detail.neighborhood}, {detail.city}
                </p>
                <p className="text-grey">{detail.address}</p>
                <p className="text-grey">
                  {detail.delivery_zones?.name ?? "Zone supprimée"} ·{" "}
                  {detail.delivery_zones?.estimated_days ?? ""}
                </p>
              </div>
            </div>
            {(detail.delivery_instructions || detail.admin_note || detail.cancelled_reason) && (
              <div className="mt-5 space-y-3 border-t border-line pt-4 text-[14px]">
                {detail.delivery_instructions && (
                  <p>
                    <span className="text-grey">Instructions client : </span>
                    {detail.delivery_instructions}
                  </p>
                )}
                {detail.admin_note && (
                  <p>
                    <span className="text-grey">Note interne : </span>
                    {detail.admin_note}
                  </p>
                )}
                {detail.cancelled_reason && (
                  <p className="text-accent-deep">
                    Annulée : {detail.cancelled_reason}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Actions</h2>
            <div className="mt-5">
              <OrderStatusActions orderId={detail.id} status={detail.status} />
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Chronologie</h2>
            <ul className="mt-4 space-y-3 text-[13px]">
              <li className="flex justify-between gap-3">
                <span className="text-grey">Reçue</span>
                <span>{formatDateTime(detail.created_at)}</span>
              </li>
              {detail.confirmed_at && (
                <li className="flex justify-between gap-3">
                  <span className="text-grey">Confirmée</span>
                  <span>{formatDateTime(detail.confirmed_at)}</span>
                </li>
              )}
              {detail.shipped_at && (
                <li className="flex justify-between gap-3">
                  <span className="text-grey">Expédiée</span>
                  <span>{formatDateTime(detail.shipped_at)}</span>
                </li>
              )}
              {detail.delivered_at && (
                <li className="flex justify-between gap-3">
                  <span className="text-grey">Livrée</span>
                  <span>{formatDateTime(detail.delivered_at)}</span>
                </li>
              )}
            </ul>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="font-display text-[22px] leading-none">Contact rapide</h2>
            <div className="mt-4 space-y-3 text-[14px]">
              <a
                href={`tel:${detail.phone.replace(/\s/g, "")}`}
                className="link-underline block font-semibold"
              >
                {formatPhone(detail.phone)}
              </a>
              <a
                href={`https://wa.me/237${detail.phone.replace(/\D/g, "").slice(-9)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline block font-semibold"
              >
                WhatsApp
              </a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
