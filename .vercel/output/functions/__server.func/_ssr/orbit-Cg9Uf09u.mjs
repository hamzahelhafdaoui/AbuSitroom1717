import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { A as ExternalLink, C as MapPin, M as Crosshair, h as Radar, l as ScanSearch, r as SquareCheckBig, w as LoaderCircle } from "../_libs/lucide-react.mjs";
import { n as cn } from "./utils-D5izKJMm.mjs";
import { n as parseCoord, r as searchPlaces, t as geocodePlacesClient } from "./geocode-D5C35alU.mjs";
import { t as UserButton } from "./gates-C1dC_6k7.mjs";
import { a as runSatelliteAnalysis, i as gibsTileUrl, n as OrbitPipeline, r as gibsSafeDate, t as GIBS_LAYERS } from "./satellite-service-D2xa1Ffr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/orbit-Cg9Uf09u.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
var DARK = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
function OrbitBrowseMap({ lat, lon, date, layer, className }) {
	const host = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const markerRef = (0, import_react.useRef)(null);
	const layerId = (0, import_react.useRef)(layer.id);
	const propsRef = (0, import_react.useRef)({
		lat,
		lon,
		date,
		layer
	});
	propsRef.current = {
		lat,
		lon,
		date,
		layer
	};
	(0, import_react.useEffect)(() => {
		if (!host.current || mapRef.current) return;
		let cancelled = false;
		import("../_libs/maplibre-gl.mjs").then((n) => n.t).then((maplibregl) => {
			if (cancelled || !host.current || mapRef.current) return;
			const { Map, Marker, NavigationControl } = maplibregl;
			const p = propsRef.current;
			const style = {
				version: 8,
				sources: {
					dark: {
						type: "raster",
						tiles: [DARK],
						tileSize: 256,
						attribution: "Esri"
					},
					gibs: {
						type: "raster",
						tiles: [gibsTileUrl(p.layer, p.date)],
						tileSize: 256,
						attribution: "NASA GIBS"
					}
				},
				layers: [{
					id: "dark",
					type: "raster",
					source: "dark"
				}, {
					id: "gibs",
					type: "raster",
					source: "gibs",
					paint: { "raster-opacity": .92 }
				}]
			};
			const map = new Map({
				container: host.current,
				style,
				center: [p.lon, p.lat],
				zoom: 5.4,
				attributionControl: { compact: true }
			});
			map.addControl(new NavigationControl({ visualizePitch: false }), "top-right");
			markerRef.current = new Marker({ color: "#e8a54b" }).setLngLat([p.lon, p.lat]).addTo(map);
			mapRef.current = map;
			layerId.current = p.layer.id;
		});
		return () => {
			cancelled = true;
			markerRef.current?.remove();
			markerRef.current = null;
			mapRef.current?.remove();
			mapRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!map) return;
		map.easeTo({
			center: [lon, lat],
			duration: 700
		});
		markerRef.current?.setLngLat([lon, lat]);
	}, [lat, lon]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!map || !map.isStyleLoaded()) return;
		const src = map.getSource("gibs");
		if (!src) return;
		const tiles = [gibsTileUrl(layer, date)];
		if (typeof src.setTiles === "function") src.setTiles(tiles);
		else {
			map.removeLayer("gibs");
			map.removeSource("gibs");
			map.addSource("gibs", {
				type: "raster",
				tiles,
				tileSize: 256,
				attribution: "NASA GIBS"
			});
			map.addLayer({
				id: "gibs",
				type: "raster",
				source: "gibs",
				paint: { "raster-opacity": .92 }
			});
		}
		layerId.current = layer.id;
	}, [layer, date]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: host,
		className,
		role: "img",
		"aria-label": `${layer.title} at ${lat.toFixed(2)}, ${lon.toFixed(2)}`
	});
}
function daysAgo(n) {
	return (/* @__PURE__ */ new Date(Date.now() - n * 864e5)).toISOString().slice(0, 10);
}
function rgbPreview(b64, w, h) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: (node) => {
			if (!node) return;
			node.width = w;
			node.height = h;
			const ctx = node.getContext("2d");
			if (!ctx) return;
			const raw = atob(b64);
			const rgb = new Uint8Array(raw.length);
			for (let i = 0; i < raw.length; i++) rgb[i] = raw.charCodeAt(i);
			const img = ctx.createImageData(w, h);
			for (let i = 0, p = 0; i < w * h; i++, p += 4) {
				img.data[p] = rgb[i * 3] ?? 0;
				img.data[p + 1] = rgb[i * 3 + 1] ?? 0;
				img.data[p + 2] = rgb[i * 3 + 2] ?? 0;
				img.data[p + 3] = 255;
			}
			ctx.putImageData(img, 0, 0);
		},
		className: "h-auto w-full rounded-md border border-border"
	});
}
function OrbitStudio() {
	const [claim, setClaim] = (0, import_react.useState)("");
	const [pin, setPin] = (0, import_react.useState)(null);
	const [hits, setHits] = (0, import_react.useState)([]);
	const [finding, setFinding] = (0, import_react.useState)(false);
	const [findNote, setFindNote] = (0, import_react.useState)("");
	const [scanBusy, setScanBusy] = (0, import_react.useState)(false);
	const [scanError, setScanError] = (0, import_react.useState)("");
	const [scan, setScan] = (0, import_react.useState)(null);
	const [checks, setChecks] = (0, import_react.useState)({});
	const [, startTransition] = (0, import_react.useTransition)();
	const after = gibsSafeDate(daysAgo(10));
	const before = gibsSafeDate(daysAgo(24));
	const claimGuess = (0, import_react.useMemo)(() => guessFromClaim(claim), [claim]);
	const links = pin ? imageryLinks(pin.lat, pin.lon, 14, after) : [];
	const layer = GIBS_LAYERS[0];
	async function findPlace() {
		setFinding(true);
		setFindNote("");
		setScan(null);
		setScanError("");
		setChecks({});
		try {
			const coord = parseCoord(claim);
			if (coord) {
				const p = {
					name: `${coord.lat.toFixed(4)}, ${coord.lon.toFixed(4)}`,
					...coord
				};
				setHits([p]);
				setPin(p);
				return;
			}
			const local = geocodePlace(claim);
			let remote = [];
			try {
				remote = await searchPlaces({ data: { q: claim } });
			} catch {
				remote = await geocodePlacesClient(claim).catch(() => []);
			}
			const merged = [];
			if (local) merged.push({
				name: local.name,
				lat: local.lat,
				lon: local.lon
			});
			for (const h of remote.slice(0, 6)) {
				if (merged.some((m) => Math.abs(m.lat - h.lat) < .015 && Math.abs(m.lon - h.lon) < .015)) continue;
				merged.push({
					name: h.name || h.label,
					lat: h.lat,
					lon: h.lon
				});
			}
			setHits(merged);
			setPin(merged[0] ?? null);
			if (!merged.length) setFindNote("No place hit — try a city, landmark, or lat, lon.");
		} finally {
			setFinding(false);
		}
	}
	async function runScan() {
		if (!pin) return;
		setScanBusy(true);
		setScanError("");
		setScan(null);
		try {
			const result = await runSatelliteAnalysis({ data: {
				lon: pin.lon,
				lat: pin.lat,
				sizeKm: 4,
				before,
				after,
				windowDays: 12,
				maxCloud: 45
			} });
			startTransition(() => setScan(result));
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Scan failed";
			setScanError(/unauth/i.test(msg) ? "Sign in to run Sentinel auto-scan." : msg);
		} finally {
			setScanBusy(false);
		}
	}
	const checked = Object.values(checks).filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "orbit-shell min-h-dvh text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "orbit-header border-b border-border px-4 py-4 md:px-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-[11px] tracking-[0.22em] text-orbit-amber uppercase",
						children: "ORBIT"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold tracking-tight md:text-3xl",
						children: "Find the place. Scan the change. Guess what it is."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-xl text-sm text-muted",
						children: "Claim → pin → SWIR/dNBR pipeline + pending-imagery queue. Only real visible change."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/go",
						className: "inline-flex h-10 items-center rounded-md border border-border bg-raised px-3 text-sm",
						children: "Phone layout"
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-3xl space-y-5 px-4 py-5 md:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "size-4 text-orbit-amber" }), "1 · Event / claim"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-28 w-full rounded-md border border-border bg-bg p-3 text-sm",
							placeholder: "e.g. new berms and vehicle park west of El Fasher after shelling…",
							value: claim,
							onChange: (e) => setClaim(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap items-center gap-2 text-xs text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded border border-border px-2 py-1 font-mono text-orbit-sky",
								children: ["guess · ", claimGuess.label]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: claimGuess.why })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: finding || !claim.trim(),
							onClick: () => void findPlace(),
							className: "mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-orbit-amber px-4 text-sm font-medium text-orbit-ink disabled:opacity-40",
							children: [finding ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }), "Find where"]
						}),
						findNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: findNote
						}) : null
					]
				}),
				hits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4 text-orbit-amber" }), "2 · Place"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: hits.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setPin(h);
								setScan(null);
								setChecks({});
							},
							className: cn("flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm", pin?.lat === h.lat && pin?.lon === h.lon ? "border-orbit-amber/50 bg-raised" : "border-border hover:border-orbit-amber/30"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [h.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-2 font-mono text-[11px] text-subtle",
								children: [
									h.lat.toFixed(3),
									", ",
									h.lon.toFixed(3)
								]
							})] })
						}) }, `${h.name}-${h.lat}`))
					})]
				}) : null,
				pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radar, { className: "size-4 text-orbit-amber" }), "3 · Imagery at pin"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-[11px] text-subtle",
								children: ["GIBS · ", after]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitBrowseMap, {
							lat: pin.lat,
							lon: pin.lon,
							date: after,
							layer,
							className: "h-[38vh] min-h-[220px] w-full overflow-hidden rounded-md border border-border"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid gap-2 sm:grid-cols-2",
							children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: l.href,
								target: "_blank",
								rel: "noreferrer",
								className: "flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm",
								children: [l.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 text-subtle" })]
							}, l.label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: scanBusy,
							onClick: () => void runScan(),
							className: "mt-4 inline-flex h-11 items-center gap-2 rounded-md border border-orbit-amber/40 bg-raised px-4 text-sm font-medium text-fg disabled:opacity-40",
							children: [scanBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-orbit-amber" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, { className: "size-4 text-orbit-amber" }), scanBusy ? "Scanning Sentinel-2 pair…" : "Auto-scan change (S2)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-muted",
							children: [
								"Pair window ≈ ",
								before,
								" → ",
								after,
								", 4 km chip, cloud < 45%. Classical Δ — not a strike call."
							]
						}),
						scanError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-damage",
							children: scanError
						}) : null
					]
				}) : null,
				scan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center gap-2 text-sm font-medium",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, { className: "size-4 text-orbit-amber" }),
								"4 · Auto-scan · ",
								scan.candidates.length,
								" blobs"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								"Valid land ",
								(scan.validFraction * 100).toFixed(0),
								"% · changed",
								" ",
								(scan.changedFraction * 100).toFixed(1),
								"% · scenes ",
								scan.before.id.slice(0, 28),
								"… →",
								" ",
								scan.after.id.slice(0, 28),
								"…"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 font-mono text-[10px] text-subtle uppercase",
								children: "Before"
							}), rgbPreview(scan.before.rgb, scan.width, scan.height)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 font-mono text-[10px] text-subtle uppercase",
								children: "After"
							}), rgbPreview(scan.after.rgb, scan.width, scan.height)] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							children: scan.candidates.slice(0, 8).map((c, i) => {
								const g = guessForChange(claim, c.score, c.pixels);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-md border border-border bg-raised/50 px-3 py-2.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium text-fg",
											children: [
												"#",
												i + 1,
												" · ",
												g.label
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono text-[11px] text-subtle",
											children: [
												"Δ",
												c.score,
												" · ",
												c.pixels,
												"px · ",
												g.confidence
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted",
										children: g.why
									})]
								}, `${c.x}-${c.y}-${i}`);
							})
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitPipeline, {
					claim,
					pin
				}),
				pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "size-4 text-orbit-amber" }), "6 · Confirm"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-[11px] text-subtle",
							children: [
								checked,
								"/",
								PAD_CONFIRM_CHECKLIST.length
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: PAD_CONFIRM_CHECKLIST.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex cursor-pointer items-start gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mt-1",
								checked: !!checks[i],
								onChange: () => setChecks((c) => ({
									...c,
									[i]: !c[i]
								}))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: checks[i] ? "text-muted line-through" : "",
								children: line
							})]
						}) }, line))
					})]
				}) : null
			]
		})]
	});
}
/** Lean find → scan → guess workbench kept alongside the sitroom. */
function OrbitPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitStudio, {});
}
//#endregion
export { OrbitPage as component };
