#!/usr/bin/env node
/**
 * Verify live Sentinel-2 L2A basemap: server mosaic register + in-app picker switch.
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:8080";
const OUT = "/workspace/screenshots";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.addInitScript(() => {
    localStorage.setItem(
      "ahsr-sudan-v2",
      JSON.stringify({
        state: {
          helpSeen: true,
          helpOpen: false,
          layerEpoch: 4,
          imagery: "s2",
          date: new Date().toISOString().slice(0, 10),
        },
        version: 0,
      }),
    );
  });
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2000);

  const gotIt = page.getByRole("button", { name: /Got it/i });
  if (await gotIt.count()) await gotIt.first().click().catch(() => {});
  await page.evaluate(() => document.querySelectorAll('[role="dialog"]').forEach((el) => el.remove()));

  let mosaicHit = false;
  page.on("response", (res) => {
    const u = res.url();
    if (u.includes("planetarycomputer.microsoft.com") && u.includes("mosaic") && u.includes("/tiles/") && res.status() === 200) {
      mosaicHit = true;
    }
  });

  // Open basemap picker and select Sentinel-2 · live L2A
  const picker = page.locator("[data-basemap-picker] button").first();
  await picker.click();
  await page.waitForTimeout(400);
  const s2opt = page.getByRole("option", { name: /Sentinel-2 · live L2A/i });
  if ((await s2opt.count()) === 0) {
    throw new Error("Basemap picker missing Sentinel-2 · live L2A option");
  }
  await s2opt.click();
  await page.waitForTimeout(3500);

  // Nudge zoom so mosaic tiles at z≥9 are requested
  const box = await page.locator("canvas").first().boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (let i = 0; i < 10; i++) await page.mouse.wheel(0, -200);
  }
  await page.waitForTimeout(6000);

  // Probe feed health for S2 L2A note
  const bodyText = await page.locator("body").innerText();
  const hasLiveLabel = /S2 L2A|live L2A|Sentinel-2 · live/i.test(bodyText);

  await page.screenshot({ path: `${OUT}/s2-live-basemap.png`, fullPage: false });

  // Direct mosaic probe from page context (CORS-friendly same as map)
  const probe = await page.evaluate(async () => {
    const day = new Date().toISOString().slice(0, 10);
    const start = new Date(Date.parse(`${day}T12:00:00Z`) - 7 * 86400000).toISOString();
    const end = new Date(Date.parse(`${day}T12:00:00Z`) + 86400000).toISOString();
    const reg = await fetch("https://planetarycomputer.microsoft.com/api/data/v1/mosaic/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        collections: ["sentinel-2-l2a"],
        datetime: `${start}/${end}`,
        query: { "eo:cloud_cover": { lt: 35 } },
        sortby: [{ field: "datetime", direction: "desc" }],
      }),
    });
    if (!reg.ok) return { ok: false, step: "register", status: reg.status };
    const { searchid } = await reg.json();
    const tj = await fetch(
      `https://planetarycomputer.microsoft.com/api/data/v1/mosaic/${searchid}/tilejson.json?collection=sentinel-2-l2a&assets=visual&asset_bidx=visual%7C1,2,3&nodata=0&format=png`,
    );
    if (!tj.ok) return { ok: false, step: "tilejson", status: tj.status };
    const { tiles } = await tj.json();
    const tmpl = tiles?.[0];
    if (!tmpl) return { ok: false, step: "tiles", status: 0 };
    // Khartoum z11
    const url = tmpl.replace("{z}", "11").replace("{x}", "1208").replace("{y}", "934");
    const tile = await fetch(url);
    return { ok: tile.ok, step: "tile", status: tile.status, bytes: (await tile.arrayBuffer()).byteLength, searchid };
  });

  const verdict = {
    ok: probe.ok && hasLiveLabel && errors.filter((e) => !/favicon|ResizeObserver/i.test(e)).length === 0,
    hasLiveLabel,
    mosaicHit,
    probe,
    errors: errors.slice(0, 12),
  };
  console.log(JSON.stringify(verdict, null, 2));
  await browser.close();
  if (!verdict.ok) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
