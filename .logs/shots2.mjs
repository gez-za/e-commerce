import { chromium } from "playwright";
const B = "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ locale: "fr-FR", viewport: { width: 1440, height: 960 } });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
// home hero
await page.goto(B + "/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: ".logs/shots2/home-hero.png" });
// home full (brand story + rails)
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.55));
await page.waitForTimeout(900);
await page.screenshot({ path: ".logs/shots2/home-mid.png" });
// shop
await page.goto(B + "/shop", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(800);
await page.screenshot({ path: ".logs/shots2/shop.png" });
// admin
await page.goto(B + "/admin/login", { waitUntil: "networkidle", timeout: 60000 });
await page.locator('input[type="email"]').fill("admin@ngoa.cm");
await page.locator('input[type="password"]').fill("ngoa-admin-2026");
await page.getByRole("button", { name: "Se connecter" }).click();
await page.waitForURL("**/admin", { timeout: 30000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: ".logs/shots2/admin-dash.png", fullPage: true });
await page.goto(B + "/admin/orders", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(800);
await page.screenshot({ path: ".logs/shots2/admin-orders.png" });
console.log("console errors:", errors.length, errors.slice(0,5));
await browser.close();
