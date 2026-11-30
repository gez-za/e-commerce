import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/cart/cart-provider";
import { ToastProvider } from "@/components/ui/toast-provider";
import { SmoothScroll } from "@/components/animations/smooth-scroll";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NGOÀ FOOTWEAR | Sneakers premium au Cameroun",
    template: "%s | NGOÀ FOOTWEAR",
  },
  description:
    "NGOÀ FOOTWEAR, maison de sneakers premium basée au Cameroun. Éditions limitées, livraison à Douala, Yaoundé et dans tout le pays. Paiement à la livraison.",
  keywords: [
    "sneakers Cameroun",
    "chaussures premium Douala",
    "livraison sneakers Yaoundé",
    "NGOÀ",
    "sneakers édition limitée",
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "NGOÀ FOOTWEAR",
    title: "NGOÀ FOOTWEAR | Sneakers premium au Cameroun",
    description:
      "Éditions limitées, livraison dans tout le Cameroun, paiement à la livraison.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "NGOÀ FOOTWEAR",
    description: "Sneakers premium au Cameroun. Paiement à la livraison.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased">
      <head>
        <link
          rel="preload"
          href="/fonts/archivo-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/bodoni-moda-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-full flex-col bg-white text-black">
        <CartProvider>
          <ToastProvider>
            <SmoothScroll>{children}</SmoothScroll>
          </ToastProvider>
        </CartProvider>
      </body>
    </html>
  );
}
