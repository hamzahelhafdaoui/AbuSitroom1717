import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/s2-live-DlSlrIB_.js
var PC_DATA = "https://planetarycomputer.microsoft.com/api/data/v1";
/**
* Dated Sentinel-2 L2A true-color mosaic (same product family as Copernicus Browser).
* Newest low-cloud scenes in a ±7 day window around the sitroom date, via Planetary Computer.
* Not an embed of the Copernicus SPA — public L2A tiles, no API key.
*/
var getS2LiveMosaic_createServerFn_handler = createServerRpc({
	id: "7a9a1a72df7948f5c0da836a28ab17646b8c0c55a45afc4055e015e9124d7777",
	name: "getS2LiveMosaic",
	filename: "src/lib/s2-live.ts"
}, (opts) => getS2LiveMosaic.__executeServer(opts));
var getS2LiveMosaic = createServerFn({ method: "GET" }).inputValidator((data) => {
	return { date: /^\d{4}-\d{2}-\d{2}$/.test(data?.date ?? "") ? data.date : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
}).handler(getS2LiveMosaic_createServerFn_handler, async ({ data }) => {
	const day = Date.parse(`${data.date}T12:00:00Z`);
	if (!Number.isFinite(day)) return {
		tiles: null,
		searchId: null,
		windowStart: null,
		windowEnd: null,
		note: `S2 L2A gap · bad date ${data.date}.`
	};
	const start = (/* @__PURE__ */ new Date(day - 6048e5)).toISOString();
	const end = new Date(day + 864e5).toISOString();
	const windowStart = start.slice(0, 10);
	const windowEnd = end.slice(0, 10);
	let reg;
	try {
		reg = await fetch(`${PC_DATA}/mosaic/register`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify({
				collections: ["sentinel-2-l2a"],
				datetime: `${start}/${end}`,
				query: { "eo:cloud_cover": { lt: 35 } },
				sortby: [{
					field: "datetime",
					direction: "desc"
				}]
			})
		});
	} catch (err) {
		return {
			tiles: null,
			searchId: null,
			windowStart,
			windowEnd,
			note: `S2 L2A gap · register failed (${err instanceof Error ? err.message : "network"}). HLS fallback stays available.`
		};
	}
	if (!reg.ok) return {
		tiles: null,
		searchId: null,
		windowStart,
		windowEnd,
		note: `S2 L2A gap · mosaic register HTTP ${reg.status}. HLS fallback stays available.`
	};
	const registered = await reg.json();
	const searchId = registered.searchid ?? null;
	const tilejsonHref = registered.links?.find((l) => l.rel === "tilejson")?.href ?? (searchId ? `${PC_DATA}/mosaic/${searchId}/tilejson.json` : null);
	if (!tilejsonHref) return {
		tiles: null,
		searchId,
		windowStart,
		windowEnd,
		note: `S2 L2A gap · no tilejson for ${windowStart}→${windowEnd}.`
	};
	const params = new URLSearchParams({
		collection: "sentinel-2-l2a",
		assets: "visual",
		asset_bidx: "visual|1,2,3",
		nodata: "0",
		format: "png"
	});
	const sep = tilejsonHref.includes("?") ? "&" : "?";
	let tj;
	try {
		tj = await fetch(`${tilejsonHref}${sep}${params.toString()}`);
	} catch (err) {
		return {
			tiles: null,
			searchId,
			windowStart,
			windowEnd,
			note: `S2 L2A gap · tilejson fetch failed (${err instanceof Error ? err.message : "network"}).`
		};
	}
	if (!tj.ok) return {
		tiles: null,
		searchId,
		windowStart,
		windowEnd,
		note: `S2 L2A gap · tilejson HTTP ${tj.status}.`
	};
	const tiles = (await tj.json()).tiles?.[0] ?? null;
	if (!tiles) return {
		tiles: null,
		searchId,
		windowStart,
		windowEnd,
		note: `S2 L2A gap · empty mosaic ${windowStart}→${windowEnd}. Cloudy window or catalog lag — try another day or Copernicus Browser.`
	};
	return {
		tiles,
		searchId,
		windowStart,
		windowEnd,
		note: `S2 L2A live · newest ≤35% cloud scenes ${windowStart}→${windowEnd} (Copernicus Sentinel-2 / Planetary Computer). ~10 m true color. Zoom ≥9. Cloudy tiles stay empty — not a negative.`
	};
});
//#endregion
export { getS2LiveMosaic_createServerFn_handler };
