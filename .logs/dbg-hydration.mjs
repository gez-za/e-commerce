import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await (await browser.newContext({ locale: "fr-FR" })).newPage();
page.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 600)));
page.on("console", (m) => {
  const t = m.text();
  if (/hydrat|Warning|did not match|server rendered/i.test(t) || m.type() === "error") console.log("[c:" + m.type() + "]", t.slice(0, 900));
});
await page.goto("http://localhost:3001/", { waitUntil: "networkidle", timeout: 120000 });
await page.waitForTimeout(5000);
console.log("done");
await browser.close();
