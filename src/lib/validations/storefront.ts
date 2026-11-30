import { z } from "zod";
import { normalizePhone } from "@/lib/utils";

const phoneInput = z
  .string()
  .trim()
  .min(1, "Le numéro de téléphone est requis")
  .refine((value) => normalizePhone(value) !== null, {
    message: "Numéro camerounais invalide (ex. 690 000 000)",
  });

const optionalEmail = z
  .string()
  .trim()
  .max(200, "Email trop long")
  .optional()
  .refine((value) => !value || z.email().safeParse(value).success, {
    message: "Adresse email invalide",
  })
  .transform((value) => (value ? value.toLowerCase() : undefined));

export const checkoutItemSchema = z.object({
  variantId: z.uuid("Identifiant de variante invalide"),
  quantity: z
    .number({ error: "Quantité invalide" })
    .int("Quantité invalide")
    .min(1, "Quantité minimale : 1")
    .max(20, "Quantité maximale : 20"),
});

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Le nom complet est requis")
    .max(80, "Nom trop long"),
  phone: phoneInput,
  email: optionalEmail,
  city: z.string().trim().min(2, "La ville est requise").max(60, "Ville trop longue"),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Le quartier est requis")
    .max(60, "Quartier trop long"),
  address: z
    .string()
    .trim()
    .min(5, "L'adresse de livraison est requise")
    .max(200, "Adresse trop longue"),
  deliveryInstructions: z
    .string()
    .trim()
    .max(300, "Instructions trop longues")
    .optional()
    .transform((value) => (value ? value : undefined)),
  deliveryZoneId: z.uuid("Zone de livraison invalide"),
  items: z.array(checkoutItemSchema).min(1, "Le panier est vide").max(50),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const trackOrderSchema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^NGO-[A-HJ-NP-Z2-9]{6}$/, "Référence invalide (ex. NGO-4K7PM2)"),
  phone: phoneInput,
});

export type TrackOrderInput = z.infer<typeof trackOrderSchema>;

export const newsletterSchema = z.object({
  email: z.email("Adresse email invalide").max(200).transform((v) => v.toLowerCase()),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Votre nom est requis").max(80),
  email: optionalEmail,
  phone: phoneInput.optional().or(z.literal("")).transform((v) => v || undefined),
  message: z
    .string()
    .trim()
    .min(10, "Le message doit contenir au moins 10 caractères")
    .max(1500, "Message trop long"),
});

export type ContactInput = z.infer<typeof contactSchema>;
