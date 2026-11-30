"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/orders", label: "Commandes" },
  { href: "/admin/products", label: "Produits" },
  { href: "/admin/customers", label: "Clients" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/settings", label: "Paramètres" },
];

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    router.push("/admin/login");
    router.refresh();
  }

  function isActive(href: string): boolean {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-label="Menu administration"
              className="flex h-9 w-9 items-center justify-center border border-line transition-colors hover:border-accent lg:hidden"
            >
              <span className="flex flex-col gap-1">
                <span className="block h-px w-4 bg-black" />
                <span className="block h-px w-4 bg-black" />
                <span className="block h-px w-4 bg-black" />
              </span>
            </button>
            <Link href="/" className="flex items-baseline gap-2">
              <span className="font-display text-[22px] leading-none">NGOÀ</span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-accent">
                Administration
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-[12px] text-grey sm:block">{email}</span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="border border-line px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-accent hover:text-accent-deep disabled:opacity-50"
            >
              {loggingOut ? "..." : "Déconnexion"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] items-start gap-8 px-5 py-8 md:px-8">
        <nav
          aria-label="Navigation administration"
          className={cn(
            "w-full max-w-[240px] shrink-0 lg:sticky lg:top-24 lg:block lg:self-start",
            open ? "block" : "hidden",
          )}
        >
          <div className="bg-black text-white">
            <div className="h-[3px] bg-accent" />
            <div className="border-b border-line-dark px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                Navigation
              </p>
            </div>

            <ul className="space-y-1 p-2">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block px-4 py-2.5 text-[13px] font-semibold transition-colors",
                      isActive(item.href)
                        ? "bg-accent text-white"
                        : "text-white/70 hover:text-accent",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="border-t border-line-dark px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                Voir le site
              </p>
              <Link
                href="/"
                className="link-underline mt-2 inline-block text-[14px] font-semibold text-white hover:text-accent"
              >
                Accueil boutique
              </Link>
            </div>
          </div>
        </nav>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
