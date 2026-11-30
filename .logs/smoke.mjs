import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const results = [];
const errors = [];
let reference = null;

const ok = (n, x = "") => results.push(`PASS ${n}${x ? " — " + x : ""}`);
const fail = (n, e) => results.push(`FAIL ${n} — ${e?.message || e}`);

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ locale: "fr-FR", viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("pageerror", (e) => errors.push(`pageerror@${page.url()}: ${e.message.slice(0, 200)}`));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`console: ${m.text()}`);
});

async function step(name, fn) {
  try {
    await fn();
    ok(name);
  } catch (e) {
    fail(name, e);
  }
}

await step("home renders brand", async () => {
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  const html = await page.content();
  if (!html.includes("NGO")) throw new Error("brand text missing");
});

await step("shop lists products", async () => {
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 60000 });
  const links = await page.locator('a[href^="/products/"]').count();
  if (links < 12) throw new Error(`only ${links} product links`);
});

await step("product page: 3D canvas + add to cart", async () => {
  await page.goto(BASE + "/products/ngoa-classic-noir-or", { waitUntil: "networkidle", timeout: 60000 });
  await page.locator('button:has-text("VUE 3D")').click();
  await page.waitForSelector("canvas", { timeout: 30000 });
  await page.getByRole("button", { name: "41", exact: true }).click();
  await page.getByRole("button", { name: /Ajouter au panier/ }).click();
  await page.waitForTimeout(800);
});

await step("cart shows the item", async () => {
  await page.goto(BASE + "/cart", { waitUntil: "networkidle", timeout: 60000 });
  const html = await page.content();
  if (!html.includes("Noir Or")) throw new Error("item missing in cart");
});

await step("checkout places an order", async () => {
  await page.goto(BASE + "/checkout", { waitUntil: "networkidle", timeout: 60000 });
  await page.getByPlaceholder("Ex. Jean Mballa").fill("E2E Smoke Test");
  await page.getByPlaceholder("690 000 000").fill("690 111 222");
  await page.getByPlaceholder("votre@email.com").fill("e2e@ngoa.cm");
  await page.getByPlaceholder("Douala").fill("Douala");
  await page.getByPlaceholder("Bonapriso").fill("Bonapriso");
  await page.getByPlaceholder("Rue, immeuble, repère...").fill("Rue E2E, Bonapriso");
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  const refEl = page.getByText(/NGO-[A-HJ-NP-Z2-9]{6}/).first();
  await refEl.waitFor({ timeout: 30000 });
  reference = (await refEl.textContent())?.match(/NGO-[A-HJ-NP-Z2-9]{6}/)?.[0];
  if (!reference) throw new Error("no reference in confirmation");
});

await step("order tracking shows the order", async () => {
  if (!reference) throw new Error("no reference from checkout");
  await page.goto(BASE + "/order-tracking", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  const html = await page.content();
  if (!html.includes(reference)) {
    await page.goto(BASE + "/order-tracking", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1500);
  }
  const html2 = await page.content();
  if (!html2.includes(reference)) throw new Error(`reference ${reference} not on tracking page`);
});

await step("admin login -> dashboard", async () => {
  await page.goto(BASE + "/admin/login", { waitUntil: "networkidle", timeout: 60000 });
  await page.locator('input[type="email"]').fill("admin@ngoa.cm");
  await page.locator('input[type="password"]').fill("ngoa-admin-2026");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("**/admin", { timeout: 30000 });
  await page.waitForTimeout(1200);
  const html = await page.content();
  if (/admin\/login/.test(page.url())) throw new Error("still on login page");
  if (!html.length) throw new Error("empty dashboard");
});

await step("admin orders lists the e2e order", async () => {
  if (!reference) throw new Error("no reference from checkout");
  await page.goto(BASE + "/admin/orders", { waitUntil: "networkidle", timeout: 60000 });
  const html = await page.content();
  if (!html.includes(reference)) throw new Error(`${reference} missing in admin orders`);
});

await step("admin products page loads", async () => {
  await page.goto(BASE + "/admin/products", { waitUntil: "networkidle", timeout: 60000 });
  const html = await page.content();
  if (!html.includes("Noir Or") && !html.includes("NGOÀ")) throw new Error("products missing");
});

await browser.close();

console.log("=== SMOKE RESULTS ===");
for (const r of results) console.log(r);
console.log(`\nreference: ${reference ?? "none"}`);
console.log(`page/console errors: ${errors.length}`);
for (const e of [...new Set(errors)].slice(0, 12)) console.log("  " + e);
const failed = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed || errors.length > 0 ? 1 : 0);
