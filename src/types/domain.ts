export type ProductStatus = "draft" | "published";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente de confirmation",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export type StoreSettings = {
  storeName: string;
  announcement: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  whatsapp: string | null;
  addressLine: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  heroTitle: string | null;
  heroSubtitle: string | null;
  aboutText: string | null;
  deliveryInfo: string | null;
  returnPolicy: string | null;
  legalInfo: string | null;
};

export type HomepageSettings = {
  featuredCollectionSlug: string | null;
  storyTitle: string | null;
  storyText: string | null;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
  position: number;
};

export type ProductColorOption = {
  id: string;
  name: string;
  hex: string | null;
};

export type ProductCard = {
  id: string;
  slug: string;
  name: string;
  priceXaf: number;
  compareAtPriceXaf: number | null;
  modelUrl: string | null;
  isNew: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  images: ProductImage[];
  colors: ProductColorOption[];
  categorySlug: string | null;
  categoryName: string | null;
  collectionSlug: string | null;
  salesCount: number;
};

export type ProductVariantOption = {
  id: string;
  size: string;
  colorName: string;
  colorHex: string | null;
  sku: string;
  priceXaf: number | null;
  available: number;
};

export type ProductDetail = ProductCard & {
  description: string;
  material: string | null;
  care: string | null;
  collectionId: string | null;
  collectionName: string | null;
  categoryId: string;
  variants: ProductVariantOption[];
  createdAt: string;
};

export type DeliveryZone = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  feeXaf: number;
  estimatedDays: string;
  active: boolean;
  position: number;
};

export type CollectionCard = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  coverImageUrl: string | null;
  status: ProductStatus;
  isFeatured: boolean;
};

export type CategoryOption = {
  id: string;
  slug: string;
  name: string;
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  collection?: string;
  min?: number;
  max?: number;
  size?: string;
  color?: string;
  flag?: "featured" | "new" | "best";
  sort?: "newest" | "price-asc" | "price-desc" | "popular" | "featured";
  page?: number;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};
