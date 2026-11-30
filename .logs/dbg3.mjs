import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await (await browser.newContext({ locale: "fr-FR" })).newPage();
await page.goto("http://localhost:3000/products/ngoa-classic-noir-or", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(2000);
const texts = await page.locator("button").allInnerTexts();
console.log("buttons:", JSON.stringify(texts));
console.log("has-text VUE 3D:", await page.locator('button:has-text("VUE 3D")').count());
console.log("getByText:", await page.getByText("VUE 3D", { exact: false }).count());
const el = page.locator('button:has-text("VUE 3D")').first();
if (await el.count()) {
  console.log("tag/role/aria:", await el.evaluate((b) => `${b.tagName} role=${b.getAttribute("role")} aria=${b.getAttribute("aria-label")} disabled=${b.disabled}`));
  await el.click({ timeout: 5000 }).then(() => console.log("clicked ok")).catch((e) => console.log("click failed:", e.message.slice(0, 150)));
  await page.waitForSelector("canvas", { timeout: 20000 }).then(() => console.log("CANVAS OK")).catch((e) => console.log("no canvas:", e.message.slice(0, 100)));
}
await browser.close();
