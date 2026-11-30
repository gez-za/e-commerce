"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { CartIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "Boutique" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "À propos" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { count, hydrated } = useCart();

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 bg-white transition-[border-color] duration-300",
          scrolled ? "border-b border-line" : "border-b border-transparent",
        )}
      >
        <div className="mx-auto grid h-[60px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 md:h-[72px] md:px-10">
          <div className="flex items-center gap-1 md:gap-3">
            <button
              type="button"
              className="-ml-2 p-2 md:hidden"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>

            <Link
              href="/"
              className="flex flex-col items-start leading-none"
              aria-label="NGOÀ FOOTWEAR, retour à l'accueil"
            >
              <span className="font-display text-[24px] leading-none md:text-[28px]">
                NGOÀ
              </span>
              <span className="mt-[3px] text-[8px] font-semibold uppercase tracking-[0.42em] text-grey md:text-[9px]">
                Footwear
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-9 md:flex" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "link-underline py-1 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors",
                  isActive(link.href)
                    ? "text-accent-deep"
                    : "text-black hover:text-accent",
                )}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-1 md:gap-3">
            <button
              type="button"
              className="p-2"
              aria-label="Rechercher"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>

            <Link
              href="/cart"
              className="relative p-2"
              aria-label={`Panier, ${hydrated ? count : 0} article${count > 1 ? "s" : ""}`}
            >
              <CartIcon />
              {hydrated && count > 0 && (
                <span className="absolute right-0 top-0.5 flex h-4 min-w-[16px] items-center justify-center bg-accent px-1 text-[10px] font-semibold leading-none text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-white">
            <form
              action="/shop"
              method="get"
              className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 md:px-10"
            >
              <SearchIcon className="shrink-0 text-grey" />
              <input
                ref={searchInputRef}
                type="search"
                name="q"
                placeholder="Rechercher un modèle, une couleur..."
                className="h-10 w-full bg-transparent text-[15px] outline-none placeholder:text-grey-soft"
                autoComplete="off"
              />
              <button
                type="submit"
                className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-deep"
              >
                Rechercher
              </button>
            </form>
          </div>
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 flex flex-col bg-black pt-[60px] md:hidden">
          <nav className="flex flex-1 flex-col justify-center gap-7 px-8" aria-label="Navigation mobile">
            {NAV_LINKS.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "font-display text-[42px] leading-none text-white transition-transform",
                  isActive(link.href) ? "text-accent" : "",
                )}
                style={{ transitionDelay: `${index * 40}ms` }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/order-tracking"
              className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-grey-dark-bg"
            >
              Suivre ma commande
            </Link>
          </nav>
          <div className="border-t border-line-dark px-8 py-6 text-[11px] uppercase tracking-[0.2em] text-grey-dark-bg">
            Livraison partout au Cameroun
          </div>
        </div>
      )}
    </>
  );
}
