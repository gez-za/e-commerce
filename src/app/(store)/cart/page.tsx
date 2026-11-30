import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Panier | NGOÀ FOOTWEAR",
  description: "Votre sélection de sneakers NGOÀ FOOTWEAR.",
};

export default function CartPage() {
  return <CartView />;
}
