export type ClassValue = string | number | null | false | undefined;

export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

/** Format an amount in FCFA (XAF): 45 000 FCFA */
export function formatXAF(amount: number): string {
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted.replace(/\u202f|\u00a0/g, " ")} FCFA`;
}

/** Thousands separator only: 45 000 */
export function formatNumber(amount: number): string {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
    .format(Math.round(amount))
    .replace(/\u202f|\u00a0/g, " ");
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...options,
  }).format(d);
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** Accent-insensitive slug: "Édition Blanche" -> "edition-blanche" */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Normalize a Cameroonian phone number to 9 digits (national format, no leading 0).
 * Accepts: 690000000, +237690000000, 237690000000, 0690000000.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length > 9 && digits.startsWith("237")) digits = digits.slice(3);
  if (digits.length === 10 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length !== 9) return null;
  if (!/^[26]/.test(digits)) return null;
  return digits;
}

export function formatPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  const local = digits.length > 9 && digits.startsWith("237") ? digits.slice(3) : digits;
  if (local.length !== 9) return input;
  return `+237 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Human-friendly, unambiguous order reference: NGO-4K7PM2 */
export function generateOrderReference(): string {
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
  }
  return `NGO-${out}`;
}

/** Resolve a stored image url (absolute, /public path or storage object path). */
export function resolveImageUrl(
  url: string | null | undefined,
  bucket: "product-images" | "site-assets" | "models",
): string | null {
  if (!url) return null;
  if (/^(https?:)?\/\//.test(url) || url.startsWith("/")) return url;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${bucket}/${url}`;
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function classNames(...values: Array<string | false | null | undefined>): string {
  return cn(...values);
}
