import { chromium, devices } from "playwright";
import { writeFileSync } from "node:fs";

const url = "http://127.0.0.1:8080/go";
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ...devices["iPhone 13"] });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e.message || e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForTimeout(2500);

const claim = page.locator("textarea").first();
await claim.fill("Heavy fighting west of Nyala; smoke near El Fasher");
await page.getByRole("button", { name: /Find place \+ imagery/i }).click();
await page.waitForTimeout(2200);

const text = await page.evaluate(() => document.body.innerText);
const hrefs = await page.evaluate(() =>
  [...document.querySelectorAll("a[href*='copernicus'], a[href*='element84'], a[href*='eo-browser']")].map(
    (a) => a.textContent?.trim(),
  ),
);

await page.screenshot({ path: "/workspace/screenshots/mobile-find-app.png", fullPage: false });
await page.screenshot({ path: "/opt/cursor/artifacts/mobile-find-app.png", fullPage: false });

const probe = {
  titleOk: /Pad hunt|AHSR/i.test(text),
  nyala: /IMAGERY HUNT[\s\S]*Nyala|Nyala/i.test(text),
  checklist: /PAD CHECKLIST/i.test(text),
  copernicus: hrefs.some((h) => /Copernicus/i.test(h || "")),
  stac: /Element84|Earth Search/i.test(text),
  noDraft: !/DRAFT POST|Copy draft/i.test(text),
  overflow: await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2),
  errors: errors.filter((e) => !/hydration|favicon|ResizeObserver|caret-color/i.test(e)).slice(0, 6),
  hrefs,
};

writeFileSync("/opt/cursor/artifacts/mobile-find-qa.json", JSON.stringify(probe, null, 2));
console.log(JSON.stringify(probe, null, 2));
await browser.close();
process.exit(
  probe.titleOk && probe.nyala && probe.checklist && probe.copernicus && probe.stac && probe.noDraft && !probe.overflow && probe.errors.length === 0
    ? 0
    : 1,
);
