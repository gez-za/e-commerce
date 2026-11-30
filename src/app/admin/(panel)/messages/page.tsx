import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatPhone } from "@/lib/utils";
import { MessageActions } from "@/components/admin/message-actions";

export const metadata: Metadata = { title: "Messages | Administration" };

type MessageRow = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  message: string;
  handled: boolean;
  created_at: string;
};

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, full_name, email, phone, message, handled, created_at")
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

  const messages = (data ?? []) as unknown as MessageRow[];
  const pending = messages.filter((item) => !item.handled).length;

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Boîte de réception</p>
        <h1 className="mt-2 font-display text-[36px] leading-none">Messages</h1>
        <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-grey">
          {pending} en attente de traitement
        </p>
      </header>

      {messages.length === 0 ? (
        <div className="border border-line bg-white px-6 py-14 text-center text-[14px] text-grey">
          Aucun message reçu.
        </div>
      ) : (
        <ul className="space-y-4">
          {messages.map((message) => (
            <li
              key={message.id}
              className={
                message.handled
                  ? "border border-line bg-white p-5"
                  : "border border-line border-l-4 border-l-accent bg-white p-5"
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[15px] font-semibold">{message.full_name}</p>
                  <p className="mt-1 text-[13px] text-grey">
                    {message.phone ? formatPhone(message.phone) : ""}
                    {message.phone && message.email ? " · " : ""}
                    {message.email ?? ""}
                    {message.email || message.phone ? " · " : ""}
                    {formatDateTime(message.created_at)}
                  </p>
                </div>
                <MessageActions id={message.id} handled={message.handled} />
              </div>
              <p className="mt-4 whitespace-pre-wrap border-t border-line pt-4 text-[14px] leading-relaxed text-grey">
                {message.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
