import { chromium } from "playwright";
const B = "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await (await browser.newContext({ locale: "fr-FR", viewport: { width: 1440, height: 960 } })).newPage();
await page.goto(B + "/admin/login", { waitUntil: "networkidle", timeout: 60000 });
await page.screenshot({ path: ".logs/shots/login.png" });
await page.locator('input[type="email"]').fill("admin@ngoa.cm");
await page.locator('input[type="password"]').fill("ngoa-admin-2026");
await page.getByRole("button", { name: "Se connecter" }).click();
await page.waitForURL("**/admin", { timeout: 30000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: ".logs/shots/dashboard.png", fullPage: true });
await page.goto(B + "/admin/orders", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(800);
await page.screenshot({ path: ".logs/shots/orders.png", fullPage: true });
const firstOrder = page.locator('a[href^="/admin/orders/"]').first();
if (await firstOrder.count()) {
  await firstOrder.click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  await page.screenshot({ path: ".logs/shots/order-detail.png", fullPage: true });
}
await browser.close();
console.log("done");
