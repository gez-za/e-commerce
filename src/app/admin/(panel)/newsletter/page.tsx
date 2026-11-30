import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";
import { NewsletterActions } from "@/components/admin/newsletter-actions";

export const metadata: Metadata = { title: "Newsletter | Administration" };

type SubscriberRow = {
  id: string;
  email: string;
  source: string;
  active: boolean;
  created_at: string;
};

export default async function AdminNewsletterPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, source, active, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return (
      <div className="border border-line bg-white p-8">
        <p className="font-display text-[24px]">Erreur de chargement.</p>
        <p className="mt-2 text-[14px] text-grey">{error.message}</p>
      </div>
    );
  }

  const subscribers = (data ?? []) as unknown as SubscriberRow[];
  const activeCount = subscribers.filter((item) => item.active).length;

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Audience</p>
        <h1 className="mt-2 font-display text-[36px] leading-none">Newsletter</h1>
        <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {activeCount} abonné{activeCount > 1 ? "s" : ""} actif
          {activeCount > 1 ? "s" : ""}
        </p>
      </header>

      <div className="overflow-x-auto border border-line bg-white">
        {subscribers.length === 0 ? (
          <p className="px-6 py-14 text-center text-[14px] text-grey">
            Aucun abonné pour l’instant.
          </p>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-black bg-white">
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Email
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Source
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  Inscrit le
                </th>
                <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-grey">
                  État
                </th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id} className="border-b border-line last:border-0 hover:bg-accent/5">
                  <td className="px-5 py-4 font-semibold">{subscriber.email}</td>
                  <td className="px-5 py-4 text-grey">{subscriber.source}</td>
                  <td className="px-5 py-4 text-grey">
                    {formatDateTime(subscriber.created_at)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        subscriber.active
                          ? "bg-black px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                          : "border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-grey"
                      }
                    >
                      {subscriber.active ? "Actif" : "Retiré"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <NewsletterActions id={subscriber.id} active={subscriber.active} />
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
