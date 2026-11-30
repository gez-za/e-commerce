import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { getDeliveryZones } from "@/lib/queries/store";

export const metadata: Metadata = {
  title: "Commande | NGOÀ FOOTWEAR",
  description:
    "Finalisez votre commande NGOÀ FOOTWEAR : paiement à la livraison, livraison dans tout le Cameroun.",
};

export default async function CheckoutPage() {
  const zones = await getDeliveryZones();

  return <CheckoutClient zones={zones} />;
}
