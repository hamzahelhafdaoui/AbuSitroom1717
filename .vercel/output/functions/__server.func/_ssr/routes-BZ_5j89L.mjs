import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { c as geocodePlace, l as imageryLinks } from "./osint-CDKk8cCX.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { A as Download, B as Aperture, F as ChevronRight, R as BookOpen, S as Library, b as MapPin, c as ScanSearch, j as Crosshair, k as ExternalLink, l as Satellite, p as Radio, w as GitCompare } from "../_libs/lucide-react.mjs";
import { n as cn } from "./utils-D5izKJMm.mjs";
import { a as TECHNIQUES, i as PAD_CONFIRM_CHECKLIST } from "./techniques-CfsY4ehZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BZ_5j89L.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SAT_IMAG_STARS = [
	{
		owner: "satellite-image-deep-learning",
		repo: "techniques",
		blurb: "DL techniques for satellite & aerial imagery",
		desks: [
			"techniques",
			"detect",
			"change"
		],
		how: "Playbook for chip / cloud / change / OBB / SITS methods we expose as honest local proxies."
	},
	{
		owner: "Oldcircle",
		repo: "geo-sleuth",
		blurb: "Agent skill that finds where a photo was taken",
		desks: ["locate"],
		how: "Claim → place → OSM/geometry cues → imagery confirm checklist (pad hunt)."
	},
	{
		owner: "torchgeo",
		repo: "torchgeo",
		blurb: "Datasets, samplers, transforms, pretrained EO models",
		desks: ["catalog", "techniques"],
		how: "Dataset + sampler vocabulary in Catalog; model families listed as not-loaded in Techniques."
	},
	{
		owner: "chrieke",
		repo: "awesome-satellite-imagery-datasets",
		blurb: "Annotated sat imagery training datasets",
		desks: ["catalog", "detect"],
		how: "Seed entries for detection / segmentation dataset cards."
	},
	{
		owner: "mapbox",
		repo: "robosat",
		blurb: "Semantic segmentation: buildings, roads, water, clouds",
		desks: ["detect"],
		how: "Class taxonomy + morphology review — no U-Net weights in client."
	},
	{
		owner: "nasa-gibs",
		repo: "worldview",
		blurb: "Browse global full-resolution satellite imagery",
		desks: ["browse"],
		how: "GIBS WMTS layers on the Browse map (MODIS / VIIRS / true-color)."
	},
	{
		owner: "plant99",
		repo: "felicette",
		blurb: "Satellite imagery for dummies",
		desks: ["acquire", "browse"],
		how: "Simple acquire path: pin → open Copernicus / LandViewer / EO Browser."
	},
	{
		owner: "acgeospatial",
		repo: "awesome-earthobservation-code",
		blurb: "Curated EO code & tutorials",
		desks: ["catalog", "techniques"],
		how: "Linked under Catalog as the EO code shelf."
	},
	{
		owner: "satellite-image-deep-learning",
		repo: "datasets",
		blurb: "Datasets for DL with sat & aerial imagery",
		desks: ["catalog"],
		how: "Cross-linked dataset cards next to awesome lists."
	},
	{
		owner: "awesome-spectral-indices",
		repo: "awesome-spectral-indices",
		blurb: "Curated spectral indices for remote sensing",
		desks: ["indices"],
		how: "NDVI / NDWI / NBR / NDBI formulas + band maps in Indices desk."
	},
	{
		owner: "sentinelsat",
		repo: "sentinelsat",
		blurb: "Search & download Copernicus Sentinel images",
		desks: ["acquire"],
		how: "Acquire deep-links + STAC search substitute (no CDSE login in-browser)."
	},
	{
		owner: "Belluxx",
		repo: "Aleph",
		blurb: "Give sat imagery, terrain, buildings, streetview to an LLM",
		desks: ["locate", "acquire"],
		how: "Context pack: pin + imagery links + checklist for an analyst/LLM handoff."
	},
	{
		owner: "radiantearth",
		repo: "stac-spec",
		blurb: "SpatioTemporal Asset Catalog specification",
		desks: ["browse", "acquire"],
		how: "Element84 Earth Search STAC queries power Browse / Acquire scene lists."
	},
	{
		owner: "sentinel-hub",
		repo: "sentinelhub-py",
		blurb: "Download & process imagery via Sentinel Hub",
		desks: ["acquire", "indices"],
		how: "EO Browser layer deep-links (true color, false color, NDVI)."
	},
	{
		owner: "ucam-eo",
		repo: "tessera",
		blurb: "Foundation model for time-series satellite imagery",
		desks: ["techniques", "change"],
		how: "Listed as foundation-model path we do not load; Change desk stays classical."
	},
	{
		owner: "deepVector",
		repo: "geospatial-machine-learning",
		blurb: "ML resources for geospatial data science",
		desks: ["catalog", "techniques"],
		how: "Background reading shelf in Catalog."
	},
	{
		owner: "planetlabs",
		repo: "notebooks",
		blurb: "Interactive notebooks from Planet Engineering",
		desks: ["catalog", "techniques"],
		how: "Commercial Planet path noted; ORBIT stays on open STAC / GIBS."
	},
	{
		owner: "opengeos",
		repo: "geospatial-data-catalogs",
		blurb: "Open geospatial datasets on AWS, EE, PC, NASA CMR, STAC",
		desks: ["catalog", "acquire"],
		how: "Catalog endpoints (Element84, Planetary Computer, GIBS) wired as live sources."
	},
	{
		owner: "wgcban",
		repo: "ChangeFormer",
		blurb: "Transformer Siamese network for change detection",
		desks: ["change"],
		how: "Inspires before/after swipe + pair workflow; no Siamese weights shipped."
	},
	{
		owner: "jasonmanesis",
		repo: "Satellite-Imagery-Datasets-Containing-Ships",
		blurb: "Ship detection / seg datasets (radar + optical)",
		desks: ["detect", "catalog"],
		how: "Ship class cards under Detect + Catalog."
	},
	{
		owner: "kr-stn",
		repo: "awesome-sentinel",
		blurb: "Tools, tutorials, APIs for Copernicus Sentinel",
		desks: ["acquire", "browse"],
		how: "Sentinel acquire recipe + Copernicus Browser pins."
	},
	{
		owner: "e-sensing",
		repo: "sits",
		blurb: "Satellite image time series in R",
		desks: ["change", "techniques"],
		how: "Time-series pairing language on Change desk."
	},
	{
		owner: "kbhujbal",
		repo: "GeoIntel-satellite_military_asset_classification_CNN",
		blurb: "SAHI + YOLOv8 military vehicle detection on HR imagery",
		desks: ["detect"],
		how: "Sliding-window / small-object doctrine — resolution gates, no YOLO weights."
	}
];
function githubUrl(s) {
	return `https://github.com/${s.owner}/${s.repo}`;
}
var ORBIT_DESKS = [
	{
		id: "browse",
		label: "Browse",
		tag: "Worldview · STAC",
		summary: "Global layers (GIBS) and Sentinel-2 STAC scenes at a pin."
	},
	{
		id: "locate",
		label: "Locate",
		tag: "geo-sleuth",
		summary: "Paste a claim, pin the place, open imagery, tick the pad checklist."
	},
	{
		id: "indices",
		label: "Indices",
		tag: "spectral",
		summary: "NDVI, NDWI, NBR, NDBI — formulas, bands, when to trust them."
	},
	{
		id: "change",
		label: "Change",
		tag: "ChangeFormer · sits",
		summary: "Before/after pair workflow and honest classical Δ scoring limits."
	},
	{
		id: "detect",
		label: "Detect",
		tag: "robosat · ships · GeoIntel",
		summary: "Segmentation classes and small-object doctrine without shipping weights."
	},
	{
		id: "catalog",
		label: "Catalog",
		tag: "datasets · opengeos",
		summary: "Training datasets and open EO endpoints from the star list."
	},
	{
		id: "techniques",
		label: "Techniques",
		tag: "DL playbook",
		summary: "What the techniques repo teaches vs what this client actually runs."
	},
	{
		id: "acquire",
		label: "Acquire",
		tag: "Sentinel · felicette",
		summary: "How to pull a scene: STAC, Copernicus, EO Browser, LandViewer."
	}
];
var SPECTRAL_INDICES = [
	{
		id: "ndvi",
		short: "NDVI",
		name: "Normalized Difference Vegetation Index",
		formula: "(NIR − Red) / (NIR + Red)",
		bands: "S2: B08, B04 · Landsat: B5, B4",
		use: "Vegetation scrape, camp clearing, crop phenology, burn recovery.",
		trap: "Soil brightness and thin cloud shift NDVI. Not a people counter.",
		eoBrowserHint: "3_NDVI"
	},
	{
		id: "ndwi",
		short: "NDWI",
		name: "Normalized Difference Water Index (McFeeters)",
		formula: "(Green − NIR) / (Green + NIR)",
		bands: "S2: B03, B08",
		use: "Standing water, flooding, canal fill, reservoir level cues.",
		trap: "Built-up shadow and wet soil can look like water. Pair with true color."
	},
	{
		id: "mndwi",
		short: "MNDWI",
		name: "Modified NDWI",
		formula: "(Green − SWIR) / (Green + SWIR)",
		bands: "S2: B03, B11",
		use: "Water vs built-up contrast when NDWI confuses roofs.",
		trap: "Needs SWIR. RGB proxies cannot substitute."
	},
	{
		id: "nbr",
		short: "NBR",
		name: "Normalized Burn Ratio",
		formula: "(NIR − SWIR) / (NIR + SWIR)",
		bands: "S2: B08, B12",
		use: "Burn severity candidates, fresh scrape next to fire scars.",
		trap: "FIRMS is thermal, not NBR. Do not equate a hotspot with a burn map."
	},
	{
		id: "ndbi",
		short: "NDBI",
		name: "Normalized Difference Built-up Index",
		formula: "(SWIR − NIR) / (SWIR + NIR)",
		bands: "S2: B11, B08",
		use: "New hardscape, yards, berms, compacted pads.",
		trap: "Bare soil and dry season raise NDBI. Confirm with morphology."
	},
	{
		id: "ndmi",
		short: "NDMI",
		name: "Normalized Difference Moisture Index",
		formula: "(NIR − SWIR) / (NIR + SWIR)",
		bands: "S2: B08, B11",
		use: "Canopy / soil moisture stress; irrigation cues.",
		trap: "Same band pair family as NBR — read the date and context."
	},
	{
		id: "bsi",
		short: "BSI",
		name: "Bare Soil Index",
		formula: "((SWIR + Red) − (NIR + Blue)) / ((SWIR + Red) + (NIR + Blue))",
		bands: "S2: B11, B04, B08, B02",
		use: "Fresh earthworks, graded pads, quarry / berm growth.",
		trap: "Dust and haze inflate bare-soil signals."
	},
	{
		id: "gndvi",
		short: "GNDVI",
		name: "Green NDVI",
		formula: "(NIR − Green) / (NIR + Green)",
		bands: "S2: B08, B03",
		use: "Chlorophyll-sensitive vegetation when red is saturated.",
		trap: "Still not a crop-type classifier."
	}
];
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
function worldviewUrl(lat, lon, date, zoom = 7) {
	const z = Math.max(3, Math.min(12, Math.round(zoom)));
	return `https://worldview.earthdata.nasa.gov/?v=${lon - 8},${lat - 5},${lon + 8},${lat + 5}&l=MODIS_Terra_CorrectedReflectance_TrueColor,Coastlines_15m&t=${date}T00:00:00Z&z=${z}`;
}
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
}).handler(createSsrRpc("c907d20dcb2c8cbec2be0f1e585f5e2e13c95ace65b57d1a848a3e38d2fa094a"));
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
var DESK_ICON = {
	browse: Satellite,
	locate: Crosshair,
	indices: Aperture,
	change: GitCompare,
	detect: ScanSearch,
	catalog: Library,
	techniques: BookOpen,
	acquire: Download
};
var DETECT_CLASSES = [
	{
		id: "building",
		label: "Buildings",
		from: "robosat",
		note: "Footprints / densification — morphology only here."
	},
	{
		id: "road",
		label: "Roads",
		from: "robosat",
		note: "Access spurs, graded tracks into compounds."
	},
	{
		id: "water",
		label: "Water",
		from: "robosat",
		note: "Standing water / canal fill; pair with NDWI."
	},
	{
		id: "cloud",
		label: "Clouds",
		from: "robosat",
		note: "QA gate — cloudy chips skip change."
	},
	{
		id: "ship",
		label: "Ships",
		from: "ship datasets",
		note: "Optical/SAR ship lists in Catalog; no detector weights."
	},
	{
		id: "vehicle",
		label: "Vehicles / AFVs",
		from: "GeoIntel SAHI",
		note: "Needs HR + sliding window; 30 m cannot resolve."
	}
];
var DATASET_CARDS = [
	{
		title: "SpaceNet / xView / DOTA families",
		source: "awesome-satellite-imagery-datasets · torchgeo",
		task: "Detection / segmentation / OBB",
		href: "https://github.com/chrieke/awesome-satellite-imagery-datasets"
	},
	{
		title: "Ship detection corpora (optical + SAR)",
		source: "jasonmanesis ship datasets",
		task: "Ship detect / classify / segment",
		href: "https://github.com/jasonmanesis/Satellite-Imagery-Datasets-Containing-Ships"
	},
	{
		title: "Open EO catalogs (AWS, PC, EE, CMR, STAC)",
		source: "opengeos/geospatial-data-catalogs",
		task: "Discovery endpoints",
		href: "https://github.com/opengeos/geospatial-data-catalogs"
	},
	{
		title: "DL datasets shelf",
		source: "satellite-image-deep-learning/datasets",
		task: "Training data index",
		href: "https://github.com/satellite-image-deep-learning/datasets"
	}
];
function todayISO() {
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function daysAgoISO(n) {
	return (/* @__PURE__ */ new Date(Date.now() - n * 864e5)).toISOString().slice(0, 10);
}
function OrbitStudio() {
	const [desk, setDesk] = (0, import_react.useState)("browse");
	const [lat, setLat] = (0, import_react.useState)(15.5);
	const [lon, setLon] = (0, import_react.useState)(32.56);
	const [placeLabel, setPlaceLabel] = (0, import_react.useState)("Khartoum");
	const [date, setDate] = (0, import_react.useState)(daysAgoISO(10));
	const [layerId, setLayerId] = (0, import_react.useState)(GIBS_LAYERS[0].id);
	const [claim, setClaim] = (0, import_react.useState)("");
	const [checks, setChecks] = (0, import_react.useState)({});
	const [scenes, setScenes] = (0, import_react.useState)([]);
	const [stacNote, setStacNote] = (0, import_react.useState)("Pick a pin, then search STAC.");
	const [stacBusy, setStacBusy] = (0, import_react.useState)(false);
	const [indexId, setIndexId] = (0, import_react.useState)(SPECTRAL_INDICES[0].id);
	const [pairA, setPairA] = (0, import_react.useState)(daysAgoISO(24));
	const [pairB, setPairB] = (0, import_react.useState)(daysAgoISO(10));
	const [, startTransition] = (0, import_react.useTransition)();
	const layer = GIBS_LAYERS.find((l) => l.id === layerId) ?? GIBS_LAYERS[0];
	const index = SPECTRAL_INDICES.find((i) => i.id === indexId) ?? SPECTRAL_INDICES[0];
	const links = (0, import_react.useMemo)(() => imageryLinks(lat, lon, 14), [lat, lon]);
	const deskMeta = ORBIT_DESKS.find((d) => d.id === desk);
	const starsForDesk = SAT_IMAG_STARS.filter((s) => s.desks.includes(desk));
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setStacBusy(true);
		searchSentinel2Stac({ data: {
			lat,
			lon,
			days: 28
		} }).then((r) => {
			if (cancelled) return;
			setScenes(r.features);
			setStacNote(r.note);
		}).catch((err) => {
			if (cancelled) return;
			setScenes([]);
			setStacNote(err instanceof Error ? err.message : "STAC error");
		}).finally(() => {
			if (!cancelled) setStacBusy(false);
		});
		return () => {
			cancelled = true;
		};
	}, [lat, lon]);
	function pinFromClaim() {
		const hit = geocodePlace(claim, placeLabel);
		if (!hit) {
			setPlaceLabel("No gazetteer hit — try a known place or lat,lon");
			return;
		}
		startTransition(() => {
			setLat(hit.lat);
			setLon(hit.lon);
			setPlaceLabel(hit.name + (hit.precise ? "" : " (region)"));
			setChecks({});
		});
	}
	function toggleCheck(i) {
		setChecks((c) => ({
			...c,
			[i]: !c[i]
		}));
	}
	const checkedCount = Object.values(checks).filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "orbit-shell min-h-dvh bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "orbit-header border-b border-border px-4 py-3 md:px-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-[11px] tracking-[0.22em] text-orbit-amber uppercase",
						children: "ORBIT · EO workbench"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold tracking-tight text-fg md:text-3xl",
						children: "Satellite imagery, end to end"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 max-w-xl text-sm text-muted",
						children: [
							"Built from your",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "text-orbit-sky underline-offset-2 hover:underline",
								href: "https://github.com/stars/hamzahelhafdaoui/lists/sat-imag",
								target: "_blank",
								rel: "noreferrer",
								children: "sat-imag"
							}),
							" ",
							"star list — Browse, Locate, Indices, Change, Detect, Catalog, Techniques, Acquire. Open stacks only; no GPU weights shipped."
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/go",
						className: "inline-flex h-10 items-center gap-1.5 rounded-md border border-border bg-raised px-3 text-sm text-fg hover:border-orbit-amber/50",
						children: ["Phone Locate", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-3.5 opacity-60" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/sitroom",
						className: "inline-flex h-10 items-center gap-1.5 rounded-md border border-border px-3 text-sm text-muted hover:text-fg",
						children: "Sitroom archive"
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl gap-4 px-4 py-4 md:grid-cols-[220px_1fr] md:px-6 md:py-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex gap-1 overflow-x-auto md:flex-col md:overflow-visible",
				"aria-label": "ORBIT desks",
				children: ORBIT_DESKS.map((d) => {
					const Icon = DESK_ICON[d.id];
					const on = desk === d.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setDesk(d.id),
						className: cn("flex min-w-[8.5rem] shrink-0 items-start gap-2 rounded-md border px-3 py-2.5 text-left transition-colors md:min-w-0", on ? "border-orbit-amber/40 bg-raised text-fg" : "border-transparent bg-transparent text-muted hover:border-border hover:bg-surface"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("mt-0.5 size-4 shrink-0", on ? "text-orbit-amber" : "text-subtle") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: d.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden font-mono text-[10px] tracking-wide text-subtle uppercase md:block",
							children: d.tag
						})] })]
					}, d.id);
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "min-w-0 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border border-border bg-surface/80 p-4 md:p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl text-fg",
								children: deskMeta.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: deskMeta.summary
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-mono text-[11px] text-subtle",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "size-3.5 text-orbit-amber" }),
									placeLabel,
									" · ",
									lat.toFixed(3),
									", ",
									lon.toFixed(3)
								]
							})]
						}), (desk === "browse" || desk === "locate" || desk === "change" || desk === "acquire") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex flex-col gap-1 text-[11px] text-subtle",
									children: ["Lat", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-10 w-28 rounded-md border border-border bg-bg px-2 font-mono text-sm text-fg",
										value: lat,
										onChange: (e) => setLat(Number(e.target.value) || 0),
										type: "number",
										step: "0.001"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex flex-col gap-1 text-[11px] text-subtle",
									children: ["Lon", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-10 w-28 rounded-md border border-border bg-bg px-2 font-mono text-sm text-fg",
										value: lon,
										onChange: (e) => setLon(Number(e.target.value) || 0),
										type: "number",
										step: "0.001"
									})]
								}),
								desk === "browse" || desk === "change" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex flex-col gap-1 text-[11px] text-subtle",
									children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-10 rounded-md border border-border bg-bg px-2 font-mono text-sm text-fg",
										type: "date",
										max: todayISO(),
										value: date,
										onChange: (e) => setDate(e.target.value || daysAgoISO(2))
									})]
								}) : null
							]
						})]
					}),
					desk === "browse" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: GIBS_LAYERS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setLayerId(l.id),
									className: cn("rounded-md border px-3 py-1.5 text-xs", layerId === l.id ? "border-orbit-amber/50 bg-raised text-fg" : "border-border text-muted hover:text-fg"),
									children: l.title.replace("Corrected Reflectance", "CR")
								}, l.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitBrowseMap, {
								lat,
								lon,
								date,
								layer,
								className: "h-[42vh] min-h-[240px] w-full overflow-hidden rounded-lg border border-border md:h-[52vh]"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted",
								children: [layer.note, " · NASA GIBS / Worldview stack. Daily layers lag about a week — blank tiles usually mean pick an earlier date."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									className: "inline-flex h-10 items-center gap-1.5 rounded-md bg-orbit-amber px-3 text-sm font-medium text-orbit-ink",
									href: worldviewUrl(lat, lon, date),
									target: "_blank",
									rel: "noreferrer",
									children: ["Open NASA Worldview", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StacPanel, {
								busy: stacBusy,
								note: stacNote,
								scenes
							})
						]
					}),
					desk === "locate" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									"geo-sleuth-inspired pad hunt: claim → gazetteer pin → imagery → checklist. Full phone UI at ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/go",
										className: "text-orbit-sky underline-offset-2 hover:underline",
										children: "/go"
									}),
									"."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "min-h-24 w-full rounded-lg border border-border bg-bg p-3 text-sm text-fg placeholder:text-subtle",
								placeholder: "Paste a claim or place name (e.g. convoy near El Fasher…)",
								value: claim,
								onChange: (e) => setClaim(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: pinFromClaim,
								className: "inline-flex h-11 items-center gap-2 rounded-md bg-orbit-amber px-4 text-sm font-medium text-orbit-ink",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }), "Pin from claim"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2 sm:grid-cols-2",
								children: links.slice(0, 6).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: l.href,
									target: "_blank",
									rel: "noreferrer",
									className: "flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm text-fg hover:border-orbit-amber/40",
									children: [l.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 text-subtle" })]
								}, l.label))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-border bg-raised/60 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-2 flex items-center justify-between text-xs text-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pad confirm checklist" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono",
										children: [
											checkedCount,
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
											onChange: () => toggleCheck(i)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: checks[i] ? "text-muted line-through" : "text-fg",
											children: line
										})]
									}) }, line))
								})]
							})
						]
					}),
					desk === "indices" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "grid gap-4 md:grid-cols-[200px_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-row gap-1 overflow-x-auto md:flex-col",
							children: SPECTRAL_INDICES.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIndexId(i.id),
								className: cn("rounded-md border px-3 py-2 text-left font-mono text-xs", indexId === i.id ? "border-orbit-amber/40 bg-raised text-fg" : "border-border text-muted"),
								children: i.short
							}, i.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border bg-raised/50 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-display text-lg text-fg",
									children: [
										index.short,
										" · ",
										index.name
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 font-mono text-sm text-orbit-amber",
									children: index.formula
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-subtle",
									children: index.bands
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-sm text-fg",
									children: index.use
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted",
									children: ["Trap: ", index.trap]
								}),
								index.eoBrowserHint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									className: "mt-4 inline-flex h-10 items-center gap-1.5 rounded-md border border-border px-3 text-sm hover:border-orbit-amber/40",
									href: links.find((l) => /NDVI/i.test(l.label))?.href ?? links.find((l) => /EO Browser/i.test(l.label))?.href,
									target: "_blank",
									rel: "noreferrer",
									children: ["Open EO Browser layer", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" })]
								}) : null
							]
						})]
					}),
					desk === "change" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "ChangeFormer / sits inspired pairing — two dates, same pin. Classical Δ only; no Siamese transformer weights."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex flex-col gap-1 text-[11px] text-subtle",
									children: ["Before", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										className: "h-10 rounded-md border border-border bg-bg px-2 font-mono text-sm",
										value: pairA,
										max: pairB,
										onChange: (e) => setPairA(e.target.value)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex flex-col gap-1 text-[11px] text-subtle",
									children: ["After", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										className: "h-10 rounded-md border border-border bg-bg px-2 font-mono text-sm",
										value: pairB,
										max: todayISO(),
										onChange: (e) => setPairB(e.target.value)
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 md:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-1 font-mono text-[10px] tracking-wide text-subtle uppercase",
									children: "Before · GIBS"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitBrowseMap, {
									lat,
									lon,
									date: pairA,
									layer: GIBS_LAYERS[0],
									className: "h-48 w-full overflow-hidden rounded-lg border border-border md:h-56"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-1 font-mono text-[10px] tracking-wide text-subtle uppercase",
									children: "After · GIBS"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitBrowseMap, {
									lat,
									lon,
									date: pairB,
									layer: GIBS_LAYERS[0],
									className: "h-48 w-full overflow-hidden rounded-lg border border-border md:h-56"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-2 text-sm text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Phenology, flood, harvest, and new metal roofs all light up as Δ." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Change ≠ damage ≠ strike. Promote only with a second evidence family." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Foundation models (TESSERA) stay listed under Techniques — not loaded here." })
								]
							})
						]
					}),
					desk === "detect" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "grid gap-3 sm:grid-cols-2",
						children: DETECT_CLASSES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-lg border border-border bg-raised/40 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base text-fg",
									children: c.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 font-mono text-[10px] tracking-wide text-orbit-sky uppercase",
									children: c.from
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: c.note
								})
							]
						}, c.id))
					}),
					desk === "catalog" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "space-y-3",
						children: DATASET_CARDS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: d.href,
							target: "_blank",
							rel: "noreferrer",
							className: "block rounded-lg border border-border bg-raised/40 p-4 hover:border-orbit-amber/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base text-fg",
									children: d.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-subtle",
									children: d.source
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: d.task
								})
							]
						}, d.title))
					}),
					desk === "techniques" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								"Mapped from",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "text-orbit-sky underline-offset-2 hover:underline",
									href: "https://github.com/satellite-image-deep-learning/techniques",
									target: "_blank",
									rel: "noreferrer",
									children: "satellite-image-deep-learning/techniques"
								}),
								". Honest about what runs locally."
							]
						}), TECHNIQUES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-lg border border-border bg-raised/40 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-mono text-xs tracking-wide text-orbit-amber uppercase",
									children: t.id
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-fg",
									children: t.playbook
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-subtle",
											children: "We run:"
										}),
										" ",
										t.weRun
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-subtle",
											children: "Limit:"
										}),
										" ",
										t.limit
									]
								})
							]
						}, t.id))]
					}),
					desk === "acquire" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "sentinelsat / sentinelhub / felicette path without CDSE login — deep links + live STAC."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
								className: "list-decimal space-y-2 pl-5 text-sm text-fg",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Pin the AOI (lat/lon above or Locate desk)." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Search Element84 Earth Search (STAC) for Sentinel-2 L2A." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Open Copernicus Browser or EO Browser on the same pin to pull/export." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "For LLM context packs (Aleph-style), copy pin + links + checklist." })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2 sm:grid-cols-2",
								children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: l.href,
									target: "_blank",
									rel: "noreferrer",
									className: "flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm hover:border-orbit-amber/40",
									children: [l.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 text-subtle" })]
								}, l.label))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StacPanel, {
								busy: stacBusy,
								note: stacNote,
								scenes
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border border-dashed border-border/80 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-mono text-[11px] tracking-[0.18em] text-subtle uppercase",
							children: "Star sources on this desk"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: starsForDesk.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: githubUrl(s),
									target: "_blank",
									rel: "noreferrer",
									className: "font-medium text-orbit-sky underline-offset-2 hover:underline",
									children: [
										s.owner,
										"/",
										s.repo
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [" — ", s.how]
								})]
							}, `${s.owner}/${s.repo}`))
						})]
					})
				]
			})]
		})]
	});
}
function StacPanel({ busy, note, scenes }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border bg-bg/60 p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-mono text-[11px] tracking-wide text-subtle uppercase",
					children: "STAC · Element84 Earth Search"
				}), busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-orbit-amber",
					children: "searching…"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 max-h-56 space-y-2 overflow-y-auto",
				children: scenes.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 rounded-md border border-border/70 px-2 py-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate font-mono text-fg",
							children: s.id
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-subtle",
							children: [s.datetime?.slice(0, 10) ?? "—", s.cloud != null ? ` · cloud ${s.cloud.toFixed(0)}%` : ""]
						})]
					}), s.thumbnail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: s.thumbnail,
						alt: "",
						className: "size-12 shrink-0 rounded object-cover",
						loading: "lazy"
					}) : null]
				}, s.id))
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitStudio, {});
}
//#endregion
export { Home as component };
