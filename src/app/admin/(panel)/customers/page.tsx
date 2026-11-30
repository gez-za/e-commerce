import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatPhone } from "@/lib/utils";

export const metadata: Metadata = { title: "Clients | Administration" };

type CustomerRow = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  city: string | null;
  neighborhood: string | null;
  created_at: string;
  orders: { count: number }[] | null;
};

export default async function AdminCustomersPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("id, full_name, phone, email, city, neighborhood, created_at, orders(count)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return (
      <div className="border border-line bg-white p-8">
        <p className="font-display text-[24px]">Erreur de chargement.</p>
        <p className="mt-2 text-[14px] text-grey">{error.message}</p>
      </div>
    );
  }

  const customers = (data ?? []) as unknown as CustomerRow[];

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Relations</p>
        <h1 className="mt-2 font-display text-[36px] leading-none">Clients</h1>
        <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {customers.length} client{customers.length > 1 ? "s" : ""}
        </p>
      </header>

      <div className="overflow-x-auto border border-line bg-white">
        {customers.length === 0 ? (
          <p className="px-6 py-14 text-center text-[14px] text-grey">
            Aucun client enregistré pour l’instant.
          </p>
        ) : (
          <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-black bg-white">
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Nom
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Téléphone
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Ville
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Commandes
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Premier contact
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-line last:border-0 hover:bg-accent/5">
                  <td className="px-5 py-4">
                    <span className="block font-semibold">{customer.full_name}</span>
                    {customer.email && (
                      <span className="text-[13px] text-grey">{customer.email}</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <a
                      href={`tel:${customer.phone.replace(/\s/g, "")}`}
                      className="link-underline font-mono text-[13px]"
                    >
                      {formatPhone(customer.phone)}
                    </a>
                  </td>
                  <td className="px-5 py-4 text-grey">
                    {customer.neighborhood ? `${customer.neighborhood}, ` : ""}
                    {customer.city ?? "—"}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/orders`}
                      className="font-semibold hover:text-accent-deep"
                    >
                      {customer.orders?.[0]?.count ?? 0}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-grey">{formatDateTime(customer.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
