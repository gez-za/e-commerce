import type { Metadata } from "next";
import { OrderTrackingClient } from "@/components/order/order-tracking-client";

export const metadata: Metadata = {
  title: "Suivre ma commande | NGOÀ FOOTWEAR",
  description:
    "Suivez l'état de votre commande NGOÀ FOOTWEAR avec votre référence et votre numéro de téléphone.",
};

export default function OrderTrackingPage() {
  return <OrderTrackingClient />;
}
