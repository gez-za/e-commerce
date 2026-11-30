import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newContext({ locale: "fr-FR" }).then((c) => c.newPage());

page.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 300)));
page.on("console", (m) => console.log("[console:" + m.type() + "]", m.text().slice(0, 300)));
page.on("requestfailed", (r) => console.log("[reqfail]", r.url().slice(0, 160), r.failure()?.errorText));
page.on("response", (r) => { if (r.status() >= 400) console.log("[http" + r.status() + "]", r.url().slice(0, 160)); });

console.log("--- PRODUCT PAGE ---");
await page.goto(BASE + "/products/ngoa-classic-noir-or", { waitUntil: "load", timeout: 60000 });
for (let i = 0; i < 6; i++) {
  await page.waitForTimeout(3000);
  const canvases = await page.locator("canvas").count();
  const btn = await page.getByRole("button", { name: /Ajouter au panier/ }).count();
  console.log(`t+${(i + 1) * 3}s canvas=${canvases} addBtn=${btn}`);
  if (canvases > 0 && btn > 0) break;
}
console.log("scripts:", await page.locator("script[src]").count());

console.log("--- CHECKOUT ---");
await page.goto(BASE + "/checkout", { waitUntil: "load", timeout: 60000 });
for (let i = 0; i < 5; i++) {
  await page.waitForTimeout(2500);
  const f = await page.getByPlaceholder("Ex. Jean Mballa").count();
  const body = (await page.locator("body").innerText()).slice(0, 120).replace(/\n/g, " | ");
  console.log(`t+${(i + 1) * 2.5}s placeholder=${f} body="${body}"`);
  if (f > 0) break;
}

console.log("--- ADMIN LOGIN ---");
await page.goto(BASE + "/admin/login", { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(2500);
const email = page.locator('input[type="email"]');
console.log("email inputs:", await email.count());
if (await email.count()) {
  await email.fill("admin@ngoa.cm");
  await page.locator('input[type="password"]').fill("ngoa-admin-2026");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForTimeout(4000);
  console.log("url after login:", page.url());
}

await browser.close();
