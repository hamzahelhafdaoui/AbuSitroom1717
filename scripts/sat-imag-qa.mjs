/**
 * Assert sat-imag wiring: Worldview + spectral chips + Sat lab lookbook.
 * Run against live preview: node scripts/sat-imag-qa.mjs
 */
import { chromium, devices } from "playwright";
import { writeFileSync } from "node:fs";

const url = process.env.QA_URL || "http://127.0.0.1:8080/";
const browser = await chromium.launch({ headless: true });
const consoleErrors = [];

const init = () => {
  localStorage.setItem(
    "ahsr-sudan-v2",
    JSON.stringify({
      state: {
        helpSeen: true,
        helpOpen: false,
        layerEpoch: 4,
        detectOn: false,
        rightTab: "find",
        layers: {
          sites: false,
          firms: true,
          flights: false,
          boxes: false,
          gibs: false,
          thermalRaster: false,
          control: false,
          news: true,
          reports: false,
          ai: false,
          gdelt: false,
          osm: false,
          vessels: false,
          corridors: false,
          rsfWatch: false,
          vista: false,
          quakes: false,
          sats: false,
          eonet: false,
          launches: false,
          freight: false,
          grid: false,
          lanes: false,
          conflict: false,
        },
      },
      version: 0,
    }),
  );
};

async function dismissHelp(page) {
  const gotIt = page.getByRole("button", { name: /Got it/i });
  if (await gotIt.count()) await gotIt.click().catch(() => {});
}

const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  ...devices["Desktop Chrome"],
});
const page = await ctx.newPage();
page.on("pageerror", (e) => consoleErrors.push(String(e.message || e)));
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
await page.addInitScript(init);
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForTimeout(3500);
await dismissHelp(page);

await page.getByRole("button", { name: /^DOCS$/i }).first().click().catch(() => {});
await page.waitForTimeout(600);
await page.locator("button").filter({ hasText: /^Find$/ }).first().click().catch(() => {});
await page.waitForTimeout(500);

const claim = page.getByPlaceholder(/claim|tweet|place/i).or(page.locator("textarea").first());
await claim.fill("Nyala");
await page.getByRole("button", { name: /Find place \+ imagery/i }).first().click();
await page.waitForTimeout(2200);

const body = await page.locator("body").innerText();
const checks = {
  worldviewBtn: /NASA Worldview/i.test(body),
  spectral: /SPECTRAL/i.test(body) && /NDVI/i.test(body) && /NDWI/i.test(body),
  swir: /SWIR|burn/i.test(body),
  lookbook: /LOOKBOOK/i.test(body),
};

await page.locator("button").filter({ hasText: /^Sat lab$/i }).first().click().catch(() => {});
await page.waitForTimeout(600);
const satlab = await page.locator("body").innerText();
checks.satlabWorldview = /nasa-gibs\/worldview/i.test(satlab);
checks.satlabSpectral = /awesome-spectral-indices/i.test(satlab);
checks.satlabChangeFormer = /ChangeFormer/i.test(satlab);
checks.satlabAleph = /Belluxx\/Aleph|Aleph/i.test(satlab);

await page.locator("button").filter({ hasText: /^Geolocate$/i }).first().click().catch(() => {});
await page.waitForTimeout(400);
const geo = await page.locator("body").innerText();
checks.geolocate = /Skyline|OSM junction|sun angle/i.test(geo);

// Collect imagery hunt hrefs
const hrefs = await page.locator("a[href*='worldview.earthdata'], a[href*='eo-browser'], a[href*='stac-browser'], a[href*='landviewer']").evaluateAll((as) =>
  as.map((a) => a.href).slice(0, 40),
);
checks.hasWorldviewHref = hrefs.some((h) => h.includes("worldview.earthdata.nasa.gov"));
checks.hasEoNdvi = hrefs.some((h) => /layerId=3_NDVI/i.test(h));
checks.hasEoNdwi = hrefs.some((h) => /layerId=7_NDWI/i.test(h));
checks.hasStacBrowser = hrefs.some((h) => h.includes("stac-browser"));

await page.screenshot({ path: "screenshots/sat-imag-find.png", fullPage: false });

const filteredErrors = consoleErrors
  .filter((e) => !/favicon|ResizeObserver|hydration|caret-color|document is not defined/i.test(e))
  .filter((e) => !/Cannot update a component/i.test(e));
const verdict = {
  ok: Object.values(checks).every(Boolean) && filteredErrors.length === 0,
  checks,
  hrefSample: hrefs.slice(0, 12),
  consoleErrors: filteredErrors.slice(0, 12),
};
writeFileSync("screenshots/sat-imag-qa.json", JSON.stringify(verdict, null, 2));
console.log(JSON.stringify(verdict, null, 2));
await browser.close();
process.exit(verdict.ok ? 0 : 1);
