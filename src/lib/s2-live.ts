import { createServerFn } from "@tanstack/react-start";

export interface S2LiveScene {
  tiles: string | null;
  searchId: string | null;
  windowStart: string | null;
  windowEnd: string | null;
  note: string;
}

const PC_DATA = "https://planetarycomputer.microsoft.com/api/data/v1";

/**
 * Dated Sentinel-2 L2A true-color mosaic (same product family as Copernicus Browser).
 * Newest low-cloud scenes in a ±7 day window around the sitroom date, via Planetary Computer.
 * Not an embed of the Copernicus SPA — public L2A tiles, no API key.
 */
export const getS2LiveMosaic = createServerFn({ method: "GET" })
  .inputValidator((data: { date?: string }) => {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(data?.date ?? "")
      ? data.date!
      : new Date().toISOString().slice(0, 10);
    return { date };
  })
  .handler(async ({ data }): Promise<S2LiveScene> => {
    const day = Date.parse(`${data.date}T12:00:00Z`);
    if (!Number.isFinite(day)) {
      return {
        tiles: null,
        searchId: null,
        windowStart: null,
        windowEnd: null,
        note: `S2 L2A gap · bad date ${data.date}.`,
      };
    }
    const start = new Date(day - 7 * 86400000).toISOString();
    const end = new Date(day + 1 * 86400000).toISOString();
    const windowStart = start.slice(0, 10);
    const windowEnd = end.slice(0, 10);

    let reg: Response;
    try {
      reg = await fetch(`${PC_DATA}/mosaic/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          collections: ["sentinel-2-l2a"],
          datetime: `${start}/${end}`,
          query: { "eo:cloud_cover": { lt: 35 } },
          sortby: [{ field: "datetime", direction: "desc" }],
        }),
      });
    } catch (err) {
      return {
        tiles: null,
        searchId: null,
        windowStart,
        windowEnd,
        note: `S2 L2A gap · register failed (${err instanceof Error ? err.message : "network"}). HLS fallback stays available.`,
      };
    }
    if (!reg.ok) {
      return {
        tiles: null,
        searchId: null,
        windowStart,
        windowEnd,
        note: `S2 L2A gap · mosaic register HTTP ${reg.status}. HLS fallback stays available.`,
      };
    }
    const registered = (await reg.json()) as {
      searchid?: string;
      links?: { rel?: string; href?: string }[];
    };
    const searchId = registered.searchid ?? null;
    const tilejsonHref =
      registered.links?.find((l) => l.rel === "tilejson")?.href ??
      (searchId ? `${PC_DATA}/mosaic/${searchId}/tilejson.json` : null);
    if (!tilejsonHref) {
      return {
        tiles: null,
        searchId,
        windowStart,
        windowEnd,
        note: `S2 L2A gap · no tilejson for ${windowStart}→${windowEnd}.`,
      };
    }
    const params = new URLSearchParams({
      collection: "sentinel-2-l2a",
      assets: "visual",
      asset_bidx: "visual|1,2,3",
      nodata: "0",
      format: "png",
    });
    const sep = tilejsonHref.includes("?") ? "&" : "?";
    let tj: Response;
    try {
      tj = await fetch(`${tilejsonHref}${sep}${params.toString()}`);
    } catch (err) {
      return {
        tiles: null,
        searchId,
        windowStart,
        windowEnd,
        note: `S2 L2A gap · tilejson fetch failed (${err instanceof Error ? err.message : "network"}).`,
      };
    }
    if (!tj.ok) {
      return {
        tiles: null,
        searchId,
        windowStart,
        windowEnd,
        note: `S2 L2A gap · tilejson HTTP ${tj.status}.`,
      };
    }
    const body = (await tj.json()) as { tiles?: string[] };
    const tiles = body.tiles?.[0] ?? null;
    if (!tiles) {
      return {
        tiles: null,
        searchId,
        windowStart,
        windowEnd,
        note: `S2 L2A gap · empty mosaic ${windowStart}→${windowEnd}. Cloudy window or catalog lag — try another day or Copernicus Browser.`,
      };
    }
    return {
      tiles,
      searchId,
      windowStart,
      windowEnd,
      note: `S2 L2A live · newest ≤35% cloud scenes ${windowStart}→${windowEnd} (Copernicus Sentinel-2 / Planetary Computer). ~10 m true color. Zoom ≥9. Cloudy tiles stay empty — not a negative.`,
    };
  });
