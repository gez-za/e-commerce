import { chromium } from "playwright";
const B = "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ locale: "fr-FR", viewport: { width: 1440, height: 960 } });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(B + "/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(700);
await page.screenshot({ path: ".logs/shots2/hero-intro.png" });   // box opening / shoe rising
await page.waitForTimeout(2600);
await page.screenshot({ path: ".logs/shots2/hero-settled.png" }); // shoe floating above open box
// switch model via chip 02
await page.getByRole("button", { name: /Modèle 2/ }).click();
await page.waitForTimeout(2400);
await page.screenshot({ path: ".logs/shots2/hero-chip2.png" });

// mobile
const mctx = await browser.newContext({ locale: "fr-FR", viewport: { width: 390, height: 844 }, isMobile: true });
const mpage = await mctx.newPage();
mpage.on("console", (m) => m.type() === "error" && errors.push("mobile: " + m.text()));
await mpage.goto(B + "/", { waitUntil: "networkidle", timeout: 60000 });
await mpage.waitForTimeout(3500);
await mpage.screenshot({ path: ".logs/shots2/hero-mobile.png" });

console.log("console/page errors:", errors.length, errors.slice(0, 8));
await browser.close();
