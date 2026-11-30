import { z } from "zod";

export const PRODUCT_STATUSES = ["draft", "published"] as const;
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export const STOCK_REASONS = [
  "order_reserved",
  "order_released",
  "order_delivered",
  "manual_entry",
  "manual_exit",
  "adjustment",
] as const;

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug trop court")
  .max(80, "Slug trop long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (lettres minuscules et tirets)");

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Le nom est requis").max(120, "Nom trop long"),
    slug: slugSchema,
    description: z
      .string()
      .trim()
      .min(10, "Description trop courte")
      .max(5000, "Description trop longue"),
    categoryId: z.uuid("Catégorie invalide"),
    collectionId: z.uuid("Collection invalide").nullish(),
    priceXaf: z
      .number({ error: "Prix invalide" })
      .int("Prix invalide")
      .min(1000, "Prix minimum 1 000 FCFA")
      .max(20_000_000, "Prix maximum dépassé"),
    compareAtPriceXaf: z
      .number({ error: "Prix barré invalide" })
      .int("Prix barré invalide")
      .min(1000)
      .max(20_000_000)
      .nullish(),
    modelUrl: z.string().trim().max(500).nullish(),
    status: z.enum(PRODUCT_STATUSES, "Statut invalide"),
    isFeatured: z.boolean(),
    isNew: z.boolean(),
    isBestSeller: z.boolean(),
    material: z.string().trim().max(200).nullish(),
    care: z.string().trim().max(500).nullish(),
  })
  .refine((data) => data.compareAtPriceXaf == null || data.compareAtPriceXaf > data.priceXaf, {
    message: "Le prix barré doit être supérieur au prix de vente",
    path: ["compareAtPriceXaf"],
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const productVariantInputSchema = z.object({
  size: z.string().trim().min(1, "Taille requise").max(12),
  colorName: z.string().trim().min(1, "Couleur requise").max(40),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Code couleur invalide (ex. #BC5A2E)")
    .nullish(),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{2,39}$/, "SKU invalide (ex. NGOA-AF1-42-WHT)"),
  priceXaf: z
    .number({ error: "Prix invalide" })
    .int()
    .min(1000)
    .max(20_000_000)
    .nullish(),
  initialStock: z
    .number({ error: "Stock invalide" })
    .int("Stock invalide")
    .min(0, "Stock négatif impossible")
    .max(9999),
});

export type ProductVariantInput = z.infer<typeof productVariantInputSchema>;

export const productImageInputSchema = z.object({
  url: z.string().trim().min(1, "Image requise").max(500),
  alt: z.string().trim().max(160).optional().transform((v) => v || null),
  position: z.number().int().min(0).max(100).default(0),
});

export const inventoryAdjustmentSchema = z.object({
  variantId: z.uuid("Variante invalide"),
  change: z
    .number({ error: "Quantité invalide" })
    .int("Quantité invalide")
    .refine((v) => v !== 0, "La quantité doit être non nulle")
    .refine((v) => Math.abs(v) <= 9999, "Ajustement trop important"),
  reason: z.enum(["manual_entry", "manual_exit", "adjustment"], "Motif invalide"),
  note: z.string().trim().max(200).optional().transform((v) => v || null),
});

export type InventoryAdjustmentInput = z.infer<typeof inventoryAdjustmentSchema>;

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, "Statut invalide"),
  note: z.string().trim().max(300).optional().transform((v) => v || null),
});

export const deliveryZoneInputSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(80),
  slug: slugSchema,
  description: z.string().trim().max(300).nullish(),
  feeXaf: z
    .number({ error: "Tarif invalide" })
    .int("Tarif invalide")
    .min(0, "Tarif négatif impossible")
    .max(100_000, "Tarif maximum 100 000 FCFA"),
  estimatedDays: z.string().trim().min(1, "Délai requis").max(60),
  active: z.boolean(),
  position: z.number().int().min(0).max(999).default(0),
});

export const adminLoginSchema = z.object({
  email: z.email("Adresse email invalide").max(200).transform((v) => v.toLowerCase()),
  password: z.string().min(8, "8 caractères minimum").max(128),
});

export const passwordResetSchema = z.object({
  email: z.email("Adresse email invalide").max(200).transform((v) => v.toLowerCase()),
});

export const updatePasswordSchema = z.object({
  password: z
    .string()
    .min(8, "8 caractères minimum")
    .max(128)
    .regex(/[0-9]/, "Ajoutez au moins un chiffre"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

export const storeSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(80),
  announcement: z.string().trim().max(160).optional().transform((v) => v || null),
  contactPhone: z.string().trim().max(30).optional().transform((v) => v || null),
  contactEmail: z.string().trim().max(200).optional().transform((v) => v || null),
  whatsapp: z.string().trim().max(30).optional().transform((v) => v || null),
  addressLine: z.string().trim().max(200).optional().transform((v) => v || null),
  instagramUrl: z.string().trim().max(300).optional().transform((v) => v || null),
  facebookUrl: z.string().trim().max(300).optional().transform((v) => v || null),
  tiktokUrl: z.string().trim().max(300).optional().transform((v) => v || null),
  heroTitle: z.string().trim().max(160).optional().transform((v) => v || null),
  heroSubtitle: z.string().trim().max(300).optional().transform((v) => v || null),
  aboutText: z.string().trim().max(4000).optional().transform((v) => v || null),
  deliveryInfo: z.string().trim().max(4000).optional().transform((v) => v || null),
  returnPolicy: z.string().trim().max(4000).optional().transform((v) => v || null),
  legalInfo: z.string().trim().max(2000).optional().transform((v) => v || null),
});

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;

const collectionSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const productSearchSchema = z.object({
  q: z.string().trim().max(120).optional().transform((v) => v || undefined),
  category: slugSchema.optional().transform((v) => v || undefined),
  collection: collectionSlugSchema.optional().transform((v) => v || undefined),
  min: z.coerce.number().int().min(0).max(20_000_000).optional(),
  max: z.coerce.number().int().min(0).max(20_000_000).optional(),
  size: z.string().trim().max(12).optional().transform((v) => v || undefined),
  color: z.string().trim().max(40).optional().transform((v) => v || undefined),
  sort: z
    .enum(["newest", "price-asc", "price-desc", "popular", "featured"], "Tri invalide")
    .default("featured"),
  page: z.coerce.number().int().min(1).max(100).default(1),
});

export type ProductSearchInput = z.infer<typeof productSearchSchema>;
