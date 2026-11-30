import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/login-form";
import { getAdminContext } from "@/lib/supabase/guards";

export const metadata: Metadata = {
  title: "Connexion | Administration NGOÀ",
  robots: { index: false },
};

export default async function AdminLoginPage() {
  const context = await getAdminContext();
  if (context) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-5 py-16">
      <div className="w-full max-w-[420px]">
        <div className="border border-line bg-white p-8">
          <div className="-mx-8 -mt-8 mb-8 h-[3px] bg-accent" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-grey">
            NGOÀ Footwear
          </p>
          <h1 className="mt-3 font-display text-[34px] leading-none">
            Administration
          </h1>
          <p className="mt-3 text-[14px] text-grey">
            Accès réservé au propriétaire de la boutique.
          </p>

          <div className="mt-8">
            <AdminLoginForm />
          </div>
        </div>

        <p className="mt-6 text-center text-[12px] text-grey">
          <Link href="/" className="link-underline">
            Retour à la boutique
          </Link>
        </p>
      </div>
    </div>
  );
}
