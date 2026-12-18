import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { i as signOut, t as authClient } from "./client-C1DBrTrR.mjs";
import { t as authMiddleware } from "./middleware-DFIQn9xn.mjs";
import { a as hasGateSessionMarker } from "./server-Nxd7Jrw9.mjs";
import { r as scanInput } from "./satellite-analysis-CBblDv6Y.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-BvTN5w3x.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/** Decimal pair, or hemisphere letters. Lat first, unless the first number cannot be a latitude. */
function parseCoord(raw) {
	const text = raw.trim();
	let m = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*°?\s*([NSns])\s*[, ]+\s*(-?\d+(?:\.\d+)?)\s*°?\s*([EWew])\s*$/);
	if (m) {
		const lat = Number(m[1]) * (m[2].toUpperCase() === "S" ? -1 : 1);
		const lon = Number(m[3]) * (m[4].toUpperCase() === "W" ? -1 : 1);
		if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return {
			lat,
			lon
		};
	}
	m = text.match(/^\s*([NSns])\s*(-?\d+(?:\.\d+)?)\s*°?\s*[, ]+\s*([EWew])\s*(-?\d+(?:\.\d+)?)\s*°?\s*$/);
	if (m) {
		const lat = Number(m[2]) * (m[1].toUpperCase() === "S" ? -1 : 1);
		const lon = Number(m[4]) * (m[3].toUpperCase() === "W" ? -1 : 1);
		if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return {
			lat,
			lon
		};
	}
	m = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);
	if (!m) return null;
	const a = Number(m[1]);
	const b = Number(m[2]);
	if (Math.abs(a) <= 90 && Math.abs(b) <= 180) return {
		lat: a,
		lon: b
	};
	if (Math.abs(b) <= 90 && Math.abs(a) <= 180) return {
		lat: b,
		lon: a
	};
	return null;
}
function zoomFor(addrType) {
	const t = addrType.toLowerCase();
	if (t.includes("country")) return 4.8;
	if (t.includes("region") || t.includes("territory")) return 6.4;
	if (t.includes("locality") || t.includes("city") || t.includes("town") || t.includes("village")) return 12.2;
	if (t.includes("point") || t.includes("street") || t.includes("address") || t.includes("poi")) return 16;
	return 12;
}
function hitsFromEsri(json, q) {
	const out = [];
	for (const [i, c] of (json.candidates ?? []).entries()) {
		const lon = c.location?.x;
		const lat = c.location?.y;
		if (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
		const kind = c.attributes?.Addr_type || "place";
		const name = c.address || c.attributes?.Match_addr || q;
		out.push({
			id: `esri-${i}-${lat.toFixed(4)}-${lon.toFixed(4)}`,
			name,
			label: kind.replace(/([A-Z])/g, " $1").trim(),
			lat,
			lon,
			kind,
			zoom: zoomFor(kind)
		});
	}
	return out;
}
function esriUrl(q) {
	return `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&maxLocations=6&outFields=Match_addr,Addr_type&singleLine=${encodeURIComponent(q)}`;
}
/** Browser fallback if the server geocoder is blocked. Same Esri service, no key. */
async function geocodePlacesClient(q) {
	const query = q.trim();
	if (query.length < 2 || parseCoord(query)) return [];
	const res = await fetch(esriUrl(query), { headers: { Accept: "application/json" } });
	if (!res.ok) throw new Error(`Geocoder HTTP ${res.status}`);
	return hitsFromEsri(await res.json(), query);
}
/** Esri World Geocoding — the same ArcGIS service the satellite basemap uses. No key. */
var searchPlaces = createServerFn({ method: "GET" }).middleware([authMiddleware]).inputValidator((data) => ({ q: String(data?.q ?? "").trim().slice(0, 160) })).handler(createSsrRpc("33d678bbd3293e97edbdec6667561944b41aad741d99f3636ecf3eadf833e3e1"));
var PLACES = [
	{
		name: "Khartoum",
		aliases: [
			"khartoum",
			"omdurman",
			"bahri"
		],
		lat: 15.5007,
		lon: 32.5599,
		precise: true
	},
	{
		name: "El Fasher",
		aliases: [
			"el fasher",
			"al-fashir",
			"fasher"
		],
		lat: 13.6279,
		lon: 25.3494,
		precise: true
	},
	{
		name: "Nyala",
		aliases: ["nyala"],
		lat: 12.0489,
		lon: 24.8807,
		precise: true
	},
	{
		name: "Port Sudan",
		aliases: ["port sudan"],
		lat: 19.6158,
		lon: 37.2164,
		precise: true
	},
	{
		name: "Wad Madani",
		aliases: ["wad madani", "wad medani"],
		lat: 14.4013,
		lon: 33.5199,
		precise: true
	},
	{
		name: "Cairo",
		aliases: ["cairo"],
		lat: 30.0444,
		lon: 31.2357,
		precise: true
	},
	{
		name: "Addis Ababa",
		aliases: ["addis", "addis ababa"],
		lat: 9.03,
		lon: 38.74,
		precise: true
	},
	{
		name: "Nairobi",
		aliases: ["nairobi"],
		lat: -1.2921,
		lon: 36.8219,
		precise: true
	},
	{
		name: "Lagos",
		aliases: ["lagos"],
		lat: 6.5244,
		lon: 3.3792,
		precise: true
	},
	{
		name: "Cape Town",
		aliases: ["cape town"],
		lat: -33.9249,
		lon: 18.4241,
		precise: true
	}
];
function geocodePlace(text) {
	if (!text) return null;
	const hay = text.toLowerCase();
	let soft = null;
	for (const p of PLACES) {
		if (!p.aliases.some((a) => hay.includes(a))) continue;
		if (p.precise) return p;
		if (!soft) soft = p;
	}
	return soft;
}
function imageryLinks(lat, lon, zoom = 14, date) {
	const la = lat.toFixed(5);
	const ln = lon.toFixed(5);
	const z = Math.max(8, Math.min(18, Math.round(zoom)));
	const d = .08;
	const west = (lon - d).toFixed(5);
	const south = (lat - d).toFixed(5);
	const east = (lon + d).toFixed(5);
	const north = (lat + d).toFixed(5);
	const day = (date || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).slice(0, 10);
	const wv = .55;
	const wvBox = `${(lon - wv).toFixed(4)},${(lat - wv).toFixed(4)},${(lon + wv).toFixed(4)},${(lat + wv).toFixed(4)}`;
	return [
		{
			label: "Copernicus Browser",
			href: `https://browser.dataspace.copernicus.eu/?zoom=${z}&lat=${la}&lng=${ln}&themeId=DEFAULT-THEME&datasetId=S2_L2A_CDAS`
		},
		{
			label: "NASA Worldview · VIIRS",
			href: `https://worldview.earthdata.nasa.gov/?v=${wvBox}&l=VIIRS_SNPP_CorrectedReflectance_TrueColor,Coastlines_15m&t=${day}-T00%3A00%3A00Z`
		},
		{
			label: "EO Browser · true color",
			href: `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=1_TRUE_COLOR`
		},
		{
			label: "EO Browser · SWIR (burn / bare)",
			href: `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=6_SWIR`
		},
		{
			label: "EO Browser · NDVI",
			href: `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=3_NDVI`
		},
		{
			label: "STAC Browser · S2 L2A",
			href: `https://radiantearth.github.io/stac-browser/#/external/earth-search.aws.element84.com/v1/collections/sentinel-2-l2a`
		},
		{
			label: "Element84 Earth Search (STAC)",
			href: `https://earth-search.aws.element84.com/v1/search?collections=sentinel-2-l2a&bbox=${west},${south},${east},${north}&limit=12`
		},
		{
			label: "Google Earth",
			href: `https://earth.google.com/web/@${la},${ln},0a,2500d,35y,0h,0t,0r`
		}
	];
}
/** Morphology cues for pad confirm — short list that actually guides an eye. */
var PAD_CONFIRM_CHECKLIST = [
	"Fresh scrape / graded earth vs surrounding tone",
	"Berms, blast walls, or revetments",
	"Parking / apron pattern (dispersed vs clustered)",
	"Access spur or new track into the site",
	"Shadow / height cues consistent with claimed structures",
	"Date the scene — do not treat undated basemap as evidence"
];
var RULES = [
	{
		kind: "airfield",
		label: "Airfield / strip activity",
		words: [
			"airfield",
			"airstrip",
			"runway",
			"il-76",
			"an-12",
			"aircraft",
			"hangar",
			"apron"
		],
		why: "Claim language points at aviation morphology."
	},
	{
		kind: "camp",
		label: "Camp / tent grid",
		words: [
			"camp",
			"tent",
			"idp",
			"displaced",
			"barracks"
		],
		why: "Claim mentions encampment / shelter patterns."
	},
	{
		kind: "burn",
		label: "Burn / scorch cue",
		words: [
			"burn",
			"fire",
			"scorch",
			"smoke",
			"airstrike",
			"bomb"
		],
		why: "Claim mentions fire or strike damage."
	},
	{
		kind: "yard",
		label: "Yard / vehicle park",
		words: [
			"convoy",
			"truck",
			"vehicle",
			"parking",
			"depot",
			"logistics",
			"cargo"
		],
		why: "Claim mentions vehicles or logistics yards."
	},
	{
		kind: "compound",
		label: "Compound / base pad",
		words: [
			"base",
			"compound",
			"barrack",
			"garrison",
			"hq",
			"outpost"
		],
		why: "Claim mentions a fortified or base-like site."
	},
	{
		kind: "earthwork",
		label: "Earthwork / berm",
		words: [
			"berm",
			"trench",
			"earthwork",
			"scrape",
			"graded",
			"ditch"
		],
		why: "Claim mentions grading or berm geometry."
	},
	{
		kind: "crossing",
		label: "Crossing / bridge cue",
		words: [
			"bridge",
			"crossing",
			"border",
			"checkpoint",
			"ford"
		],
		why: "Claim mentions a crossing or border point."
	}
];
function guessFromClaim(claim) {
	const hay = claim.toLowerCase();
	for (const r of RULES) if (r.words.some((w) => hay.includes(w))) return {
		kind: r.kind,
		label: r.label,
		why: r.why,
		confidence: "moderate"
	};
	return {
		kind: "unknown",
		label: "Unresolved change",
		why: "No strong keyword match — treat as a change candidate for human review.",
		confidence: "low"
	};
}
function guessForChange(claim, score, pixels) {
	const base = guessFromClaim(claim);
	if (base.kind !== "unknown") return base;
	if (score >= 50 && pixels >= 40) return {
		kind: "earthwork",
		label: "Strong surface change",
		why: "High Δ and blob size — often scrape, roof, or bare-earth shift.",
		confidence: "low"
	};
	return base;
}
var GIBS_LAYERS = [
	{
		id: "modis_terra_correct",
		title: "MODIS Terra Corrected Reflectance",
		product: "MODIS_Terra_CorrectedReflectance_TrueColor",
		period: "daily",
		format: "jpg",
		matrix: "250m",
		note: "Daily true color — Worldview default look."
	},
	{
		id: "modis_aqua_correct",
		title: "MODIS Aqua Corrected Reflectance",
		product: "MODIS_Aqua_CorrectedReflectance_TrueColor",
		period: "daily",
		format: "jpg",
		matrix: "250m",
		note: "Afternoon pass; fills Terra gaps."
	},
	{
		id: "viirs_snpp",
		title: "VIIRS SNPP Corrected Reflectance",
		product: "VIIRS_SNPP_CorrectedReflectance_TrueColor",
		period: "daily",
		format: "jpg",
		matrix: "250m",
		note: "Sharper daily true color when available."
	},
	{
		id: "viirs_fires",
		title: "VIIRS SNPP Fires & Thermal Anomalies",
		product: "VIIRS_SNPP_Thermal_Anomalies_375m_Night",
		period: "daily",
		format: "png",
		matrix: "1km",
		note: "Thermal markers — not a strike map."
	},
	{
		id: "blue_marble",
		title: "Blue Marble Next Generation",
		product: "BlueMarble_NextGeneration",
		period: "composite",
		format: "jpg",
		matrix: "500m",
		note: "Cloud-free backdrop for orientation."
	}
];
var MATRIX = {
	"250m": "GoogleMapsCompatible_Level9",
	"500m": "GoogleMapsCompatible_Level8",
	"1km": "GoogleMapsCompatible_Level6",
	"2km": "GoogleMapsCompatible_Level6"
};
/** Daily GIBS products lag a few days — clamp so Browse is never a blank 404 sea. */
function gibsSafeDate(date, lagDays = 8) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return gibsSafeDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10), lagDays);
	const picked = Date.parse(`${date}T12:00:00Z`);
	const max = Date.now() - lagDays * 864e5;
	return new Date(Number.isFinite(picked) ? Math.min(picked, max) : max).toISOString().slice(0, 10);
}
/** WebMercator tile URL for GIBS (EPSG:3857). */
function gibsTileUrl(layer, date) {
	const time = layer.period === "composite" ? "default" : gibsSafeDate(date);
	return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer.product}/default/${time}/${MATRIX[layer.matrix]}/{z}/{y}/{x}.${layer.format}`;
}
var runSatelliteAnalysis = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => scanInput(data)).handler(createSsrRpc("b92cb569c89837647f88274b87e4fe2b3a23661ae77698d10549593f36023b86"));
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;
	return {
		user: user ? {
			id: user.id,
			displayName: user.name ?? null,
			primaryEmail: user.email ?? null,
			profileImageUrl: user.image ?? null,
			isDevFallback: false
		} : null,
		isPending
	};
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
//#endregion
export { createSsrRpc as a, gibsSafeDate as c, guessFromClaim as d, imageryLinks as f, searchPlaces as h, cn as i, gibsTileUrl as l, runSatelliteAnalysis as m, PAD_CONFIRM_CHECKLIST as n, geocodePlace as o, parseCoord as p, UserButton as r, geocodePlacesClient as s, GIBS_LAYERS as t, guessForChange as u };
