import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/supabase/guards";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = await getAdminContext();
  if (!context) redirect("/admin/login");

  return <AdminShell email={context.email}>{children}</AdminShell>;
}
