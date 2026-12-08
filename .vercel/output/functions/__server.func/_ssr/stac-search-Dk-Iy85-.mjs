import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stac-search-Dk-Iy85-.js
var EARTH_SEARCH = "https://earth-search.aws.element84.com/v1/search";
function pickLink(links, rel) {
	return links?.find((l) => l.rel === rel)?.href ?? null;
}
var searchSentinel2Stac_createServerFn_handler = createServerRpc({
	id: "c907d20dcb2c8cbec2be0f1e585f5e2e13c95ace65b57d1a848a3e38d2fa094a",
	name: "searchSentinel2Stac",
	filename: "src/lib/stac-search.ts"
}, (opts) => searchSentinel2Stac.__executeServer(opts));
var searchSentinel2Stac = createServerFn({ method: "GET" }).inputValidator((data) => {
	const lat = Number(data?.lat);
	const lon = Number(data?.lon);
	const days = Math.min(60, Math.max(7, Number(data?.days) || 21));
	if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("lat/lon required");
	return {
		lat,
		lon,
		days
	};
}).handler(searchSentinel2Stac_createServerFn_handler, async ({ data }) => {
	const delta = .12;
	const bbox = [
		data.lon - delta,
		data.lat - delta,
		data.lon + delta,
		data.lat + delta
	];
	const end = /* @__PURE__ */ new Date();
	const body = {
		collections: ["sentinel-2-l2a"],
		bbox,
		datetime: `${(/* @__PURE__ */ new Date(end.getTime() - data.days * 864e5)).toISOString()}/${end.toISOString()}`,
		limit: 12,
		query: { "eo:cloud_cover": { lt: 60 } },
		sortby: [{
			field: "properties.datetime",
			direction: "desc"
		}]
	};
	let res;
	try {
		res = await fetch(EARTH_SEARCH, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/geo+json"
			},
			body: JSON.stringify(body)
		});
	} catch (err) {
		return {
			features: [],
			note: `STAC search failed (${err instanceof Error ? err.message : "network"}).`
		};
	}
	if (!res.ok) return {
		features: [],
		note: `STAC HTTP ${res.status} from Element84 Earth Search.`
	};
	const features = ((await res.json()).features ?? []).map((f) => ({
		id: f.id ?? "unknown",
		datetime: f.properties?.datetime ?? null,
		cloud: typeof f.properties?.["eo:cloud_cover"] === "number" ? f.properties["eo:cloud_cover"] : null,
		collection: f.collection ?? "sentinel-2-l2a",
		thumbnail: f.assets?.thumbnail?.href ?? f.assets?.overview?.href ?? null,
		selfHref: pickLink(f.links, "self"),
		bbox: f.bbox ?? null
	}));
	return {
		features,
		note: features.length === 0 ? `No Sentinel-2 L2A scenes <60% cloud in the last ${data.days} days for this pin.` : `Element84 Earth Search · ${features.length} Sentinel-2 L2A scenes.`
	};
});
//#endregion
export { searchSentinel2Stac_createServerFn_handler };
