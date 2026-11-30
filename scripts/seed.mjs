/**
 * NGOÀ FOOTWEAR — seed
 *
 * Creates the owner admin account, the catalog (category, collections,
 * 12 colorway products with variants, inventory and image rows).
 * Idempotent: safe to re-run.
 *
 * Required environment (see .env.local):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Optional:
 *   ADMIN_EMAIL (default admin@ngoa.cm)
 *   ADMIN_PASSWORD (default ngoa-admin-2026)
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(file) {
  const full = path.join(ROOT, file);
  if (!existsSync(full)) return;
  const content = readFileSync(full, "utf8");
  for (const line of content.split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    let value = rawValue.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ngoa.cm";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ngoa-admin-2026";

if (!URL || !SERVICE_KEY) {
  console.error(
    "Manquant : NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (dans .env.local).",
  );
  process.exit(1);
}

const admin = createClient(URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ---------- data ----------

const SIZES = ["39", "40", "41", "42", "43", "44", "45"];

/** accent hex + label derived from the real colorway renders */
const COLORWAYS = [
  { file: "colorway-01", label: "Noir Or", hex: "#e5b141" },
  { file: "colorway-02", label: "Blanc Perle", hex: "#cdc4c3" },
  { file: "colorway-03", label: "Blanc Argent", hex: "#b3a6a4" },
  { file: "colorway-04", label: "Blanc Craie", hex: "#c9bcb6" },
  { file: "colorway-05", label: "Blanc Ciel", hex: "#7ccae0" },
  { file: "colorway-06", label: "Blanc Cacao", hex: "#453430" },
  { file: "colorway-07", label: "Violet Nuit", hex: "#412188" },
  { file: "colorway-08", label: "Rouge Signature", hex: "#b50a0a" },
  { file: "colorway-09", label: "Blanc Anthracite", hex: "#525253" },
  { file: "colorway-10", label: "Blanc Pur", hex: "#e9e9ea" },
  { file: "colorway-11", label: "Bordeaux", hex: "#82092d" },
  { file: "colorway-12", label: "Noir Grenat", hex: "#721919" },
];

const PRICES = [
  45000, 45000, 42000, 42000, 45000, 42000, 48000, 48000, 42000, 45000, 48000, 45000,
];
const COMPARE_AT = [
  55000, 55000, null, 50000, 55000, null, 58000, 58000, null, 55000, 58000, 55000,
];
const STOCK = [12, 9, 6, 14, 11, 4, 8, 10, 13, 7, 5, 9];
const COLLECTION_CYCLE = ["best-sellers", "nouveautes", "classiques"];
const VIEWS = ["profil", "trois-quarts", "haut", "derriere"];

const DESCRIPTION = (label) =>
  `La silhouette signature NGOÀ dans la coloration ${label} : cuir pleine fleur sélectionné, coutures renforcées, semelle cupsole amortissante et doublure respirante. Production contrôlée, séries limitées. Livraison dans tout le Cameroun, paiement à la livraison.`;

const CARE =
  "Nettoyer avec un chiffon doux légèrement humide. Sécher à l'air libre, à l'abri du soleil direct. Ne pas laver en machine.";

// ---------- helpers ----------

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function ensureAdmin() {
  const email = ADMIN_EMAIL;
  let userId = null;

  try {
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) throw error;
    const existing = data.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (existing) userId = existing.id;
  } catch (error) {
    console.error("Liste des utilisateurs impossible :", error.message);
    process.exit(1);
  }

  if (!userId) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: ADMIN_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: "Propriétaire NGOÀ" },
    });
    if (error) {
      console.error("Création du compte admin impossible :", error.message);
      process.exit(1);
    }
    userId = data.user.id;
    console.log(`Compte admin créé : ${email}`);
  } else {
    console.log(`Compte admin déjà présent : ${email}`);
  }

  const { error: profileError } = await admin
    .from("profiles")
    .upsert(
      { id: userId, email, full_name: "Propriétaire NGOÀ", role: "admin" },
      { onConflict: "id" },
    );
  if (profileError) {
    // profiles may be owned by RLS even for service role in edge cases
    console.warn("Profil admin :", profileError.message);
  } else {
    console.log("Profil admin en place (role=admin).");
  }
}

async function ensureCategory() {
  const { data, error } = await admin
    .from("categories")
    .upsert(
      {
        slug: "sneakers",
        name: "Sneakers",
        description: "Sneakers premium NGOÀ, cuir et séries limitées.",
        position: 0,
      },
      { onConflict: "slug" },
    )
    .select("id")
    .single();
  if (error) {
    console.error("Catégorie :", error.message);
    process.exit(1);
  }
  console.log("Catégorie sneakers en place.");
  return data.id;
}

async function ensureCollections() {
  const rows = [
    {
      slug: "nouveautes",
      name: "Nouveautés",
      description: "Les dernières sorties de la maison.",
      is_featured: true,
      position: 1,
    },
    {
      slug: "best-sellers",
      name: "Best-sellers",
      description: "Les modèles les plus portés.",
      is_featured: false,
      position: 2,
    },
    {
      slug: "classiques",
      name: "Classiques",
      description: "Les essentiels permanents NGOÀ.",
      is_featured: false,
      position: 3,
    },
  ];

  const map = {};
  for (const row of rows) {
    const { data, error } = await admin
      .from("collections")
      .upsert(row, { onConflict: "slug" })
      .select("id, slug")
      .single();
    if (error) {
      console.error(`Collection ${row.slug} :`, error.message);
      process.exit(1);
    }
    map[row.slug] = data.id;
  }
  console.log("Collections en place.");
  return map;
}

async function ensureProduct({ colorway, index, categoryId, collections }) {
  const name = `NGOÀ Classic ${colorway.label}`;
  const slug = `ngoa-classic-${slugify(colorway.label)}`;
  const collectionSlug = COLLECTION_CYCLE[index % COLLECTION_CYCLE.length];
  const isFeatured = index < 4;
  const isNew = collectionSlug === "nouveautes" || index % 4 === 1;
  const isBestSeller = collectionSlug === "best-sellers";
  const modelUrl = `/models/${colorway.file}.glb`;

  const { data: product, error } = await admin
    .from("products")
    .upsert(
      {
        slug,
        name,
        description: DESCRIPTION(colorway.label),
        category_id: categoryId,
        collection_id: collections[collectionSlug],
        price_xaf: PRICES[index],
        compare_at_price_xaf: COMPARE_AT[index],
        model_url: modelUrl,
        status: "published",
        is_featured: isFeatured,
        is_new: isNew,
        is_best_seller: isBestSeller,
        material: "Cuir pleine fleur, doublure textile, semelle caoutchouc",
        care: CARE,
      },
      { onConflict: "slug" },
    )
    .select("id, slug")
    .single();

  if (error) {
    console.error(`Produit ${slug} :`, error.message);
    process.exit(1);
  }

  // ----- variants + inventory -----
  const { data: existingVariants } = await admin
    .from("product_variants")
    .select("id, size, sku")
    .eq("product_id", product.id);

  const existingBySize = new Map(
    (existingVariants ?? []).map((row) => [row.size, row]),
  );

  const skuBase = `NGOA-CL-${String(index + 1).padStart(2, "0")}`;

  for (const size of SIZES) {
    let variantId;
    const existing = existingBySize.get(size);
    if (existing) {
      variantId = existing.id;
    } else {
      const { data: created, error: variantError } = await admin
        .from("product_variants")
        .insert({
          product_id: product.id,
          size,
          color_name: colorway.label,
          color_hex: colorway.hex,
          sku: `${skuBase}-${size}`,
        })
        .select("id")
        .single();
      if (variantError) {
        console.error(`Variante ${slug} ${size} :`, variantError.message);
        process.exit(1);
      }
      variantId = created.id;
    }

    const { data: inv } = await admin
      .from("inventory")
      .select("variant_id")
      .eq("variant_id", variantId)
      .maybeSingle();

    if (!inv) {
      const { error: invError } = await admin.from("inventory").insert({
        variant_id: variantId,
        quantity_on_hand: STOCK[index],
        quantity_reserved: 0,
        low_stock_threshold: 5,
      });
      if (invError) {
        console.error(`Stock ${slug} ${size} :`, invError.message);
        process.exit(1);
      }
    }
  }

  // ----- images (replace set for this product) -----
  const { data: imageRows } = await admin
    .from("product_images")
    .select("id")
    .eq("product_id", product.id);
  if (imageRows && imageRows.length > 0) {
    await admin.from("product_images").delete().eq("product_id", product.id);
  }

  const images = VIEWS.map((view, i) => ({
    product_id: product.id,
    url: `/images/products/${colorway.file}-${view}.webp`,
    alt: `${name} — vue ${view}`,
    position: i,
  }));
  const { error: imageError } = await admin.from("product_images").insert(images);
  if (imageError) {
    console.error(`Images ${slug} :`, imageError.message);
    process.exit(1);
  }

  console.log(`Produit ${slug} (variantes: ${SIZES.length}, images: ${images.length})`);
  return product;
}

// ---------- main ----------

async function main() {
  console.log(`Seed → ${URL}`);
  await ensureAdmin();
  const categoryId = await ensureCategory();
  const collections = await ensureCollections();

  for (let index = 0; index < COLORWAYS.length; index += 1) {
    await ensureProduct({
      colorway: COLORWAYS[index],
      index,
      categoryId,
      collections,
    });
  }

  console.log("Seed terminé.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
