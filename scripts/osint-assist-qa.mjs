import { chromium, devices } from "playwright";
import { writeFileSync } from "node:fs";

const url = "http://127.0.0.1:8080/";
const browser = await chromium.launch({ headless: true });

async function dismissHelp(page) {
  const gotIt = page.getByRole("button", { name: /Got it/i });
  if (await gotIt.count()) await gotIt.click().catch(() => {});
}

async function openFindDesk(page) {
  await page.getByRole("button", { name: /^DOCS$/i }).first().click().catch(() => {});
  await page.waitForTimeout(700);
  // Prefer exact Find tab in the desk rail
  const findTab = page.locator("button").filter({ hasText: /^Find$/ }).first();
  if (await findTab.count()) await findTab.click().catch(() => {});
  await page.waitForTimeout(500);
}

const init = () => {
  localStorage.setItem(
    "ahsr-sudan-v2",
    JSON.stringify({
      state: {
        helpSeen: true,
        helpOpen: false,
        layerEpoch: 4,
        detectOn: true,
        rightTab: "find",
        layers: {
          sites: false,
          firms: true,
          flights: false,
          boxes: true,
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

// —— Mobile ——
const mobile = await browser.newContext({ ...devices["iPhone 13"] });
const mPage = await mobile.newPage();
const consoleErrors = [];
mPage.on("pageerror", (e) => consoleErrors.push(String(e.message || e)));
mPage.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
await mPage.addInitScript(init);
await mPage.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await mPage.waitForTimeout(4000);
await dismissHelp(mPage);
// Mobile uses bottom DOCS / docs tab
const docsTab = mPage.getByRole("button", { name: /^docs$/i }).first();
if (await docsTab.count()) await docsTab.click().catch(() => {});
else await openFindDesk(mPage);
await mPage.waitForTimeout(800);
const findTabM = mPage.locator("button").filter({ hasText: /^Find$/ }).first();
if (await findTabM.count()) await findTabM.click().catch(() => {});
await mPage.waitForTimeout(600);

const claim = mPage.locator("textarea").first();
if (await claim.count()) {
  await claim.fill(
    "Heavy fighting reported west of Nyala overnight; smoke near El Fasher periurban belt.",
  );
  await mPage.getByRole("button", { name: /Find place \+ imagery/i }).click();
  await mPage.waitForTimeout(2800);
}

const text = await mPage.evaluate(() => document.body.innerText);
const hrefs = await mPage.evaluate(() =>
  [
    ...document.querySelectorAll(
      "a[href*='copernicus'], a[href*='sentinel-hub'], a[href*='eo-browser'], a[href*='eos.com/landviewer'], a[href*='worldview.earthdata'], a[href*='stac-browser']",
    ),
  ].map((a) => ({ label: a.textContent?.trim(), href: a.href })),
);

const probe = {
  hasFindTab: /Find place|CLAIM OR PLACE|IMAGERY HUNT/i.test(text),
  matchedNyala: /IMAGERY HUNT · Nyala|Matched “nyala”/i.test(text) || (/Nyala/i.test(text) && /IMAGERY HUNT/i.test(text)),
  hasCopernicus: hrefs.some((h) => /copernicus/i.test(h.href)) || /Copernicus Browser/i.test(text),
  hasLandViewer:
    hrefs.some((h) => /eos\.com\/landviewer/i.test(h.href) && /lat=/.test(h.href)) ||
    /EOS LandViewer snapshot/i.test(text),
  hasFalseColor: /False color \(burn|EO Browser · false color|layerId=2_FALSE_COLOR/i.test(text) ||
    hrefs.some((h) => /2_FALSE_COLOR/i.test(h.href)),
  hasNdvi: /NDVI \(clearing\)|EO Browser · NDVI|layerId=3_NDVI/i.test(text) ||
    hrefs.some((h) => /3_NDVI/i.test(h.href)),
  hasStac: /Element84 Earth Search|earth-search\.aws\.element84|STAC Browser/i.test(text) || hrefs.some((h) => /element84|earth-search|stac-browser/i.test(h.href)),
  hasWorldview:
    /NASA Worldview/i.test(text) || hrefs.some((h) => /worldview\.earthdata\.nasa\.gov/i.test(h.href)),
  hasChecklist: /LOOK FOR|AfriMEOSINT-style|Apron|dirt strip|Sand berm/i.test(text),
  hasLookbook: /LOOKBOOK|Patterns|Datasets|Sat lab|Clandestine|awesome-sentinel-2|sat-imag/i.test(text),
  hasNoDraft: !/DRAFT POST|Copy draft|Auto-OSINT draft/i.test(text),
  firmsCue: /FIRMS/i.test(text),
  hrefs: hrefs.slice(0, 4),
  consoleErrors: consoleErrors
    .filter((e) => !/favicon|ResizeObserver|hydration|caret-color|document is not defined/i.test(e))
    .filter((e) => !/Cannot update a component/i.test(e))
    .slice(0, 8),
  snippet: text.match(/IMAGERY HUNT[\s\S]{0,220}/)?.[0] ?? text.slice(0, 240),
};

await mPage.screenshot({ path: "/workspace/screenshots/osint-assist-mobile.png", fullPage: false });
await mPage.screenshot({ path: "/opt/cursor/artifacts/find-imagery-mobile.png", fullPage: false });

// —— Desktop ——
const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const deskPage = await deskCtx.newPage();
await deskPage.addInitScript(init);
await deskPage.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await deskPage.waitForTimeout(3500);
await dismissHelp(deskPage);
await openFindDesk(deskPage);
const claim2 = deskPage.locator("textarea").first();
if (await claim2.count()) {
  await claim2.fill("Nyala");
  await deskPage.getByRole("button", { name: /Find place \+ imagery/i }).click();
  await deskPage.waitForTimeout(2200);
}
await deskPage.screenshot({ path: "/opt/cursor/artifacts/find-imagery-desktop.png", fullPage: false });
const deskText = await deskPage.evaluate(() => document.body.innerText);
probe.desktopHunt = /IMAGERY HUNT · Nyala|Copernicus Browser/i.test(deskText);
probe.desktopLandViewer = /EOS LandViewer/i.test(deskText);
probe.desktopNoDraft = !/DRAFT POST|Copy draft/i.test(deskText);
probe.desktopSnippet = deskText.match(/IMAGERY HUNT[\s\S]{0,180}/)?.[0] ?? "";
const deskLand = await deskPage.evaluate(() =>
  [...document.querySelectorAll("a[href*='eos.com/landviewer']")].map((a) => a.href),
);
probe.desktopLandViewerDeep = deskLand.some((h) => /lat=/.test(h) && /lng=/.test(h));

writeFileSync("/opt/cursor/artifacts/find-imagery-qa.json", JSON.stringify(probe, null, 2));
console.log(JSON.stringify(probe, null, 2));

await browser.close();
const ok =
  probe.hasFindTab &&
  probe.hasCopernicus &&
  probe.hasLandViewer &&
  probe.hasFalseColor &&
  probe.hasNdvi &&
  probe.hasStac &&
  probe.hasWorldview &&
  probe.hasChecklist &&
  probe.hasLookbook &&
  probe.hasNoDraft &&
  probe.matchedNyala &&
  probe.desktopHunt &&
  probe.desktopLandViewer &&
  probe.desktopLandViewerDeep &&
  probe.desktopNoDraft;
process.exit(ok ? 0 : 1);
