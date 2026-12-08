import { r as createServerFn } from "./ssr.mjs";
import { l as imageryLinks, o as GAZETTEER, s as SEED_REPORTS } from "./osint-C1__TnYd.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { c as haversineKm, m as padBbox, p as nearest, r as CONTROL_CITIES, u as inBbox } from "./control-bKsyImHS.mjs";
import { u as snapshotUrl } from "./utils-D5izKJMm.mjs";
import { p as SITES } from "./warroom-data-BOQ284NZ.mjs";
import { c as useAppStore, i as modelToKlass, n as featuresFromShape, o as predictChip, t as DEFAULT_WEIGHTS } from "./store-D1QG3_Ia.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tile-assist-Dk0dbANq.js
/** Expanded pad / scene checklist driven by real East Africa / Sudan OSINT patterns. */
var LOOK_CUES = [
	{
		id: "apron-count",
		kind: "airfield",
		label: "Apron / hardstand object count band",
		why: "Large airframes and dense pads show at ~3–10 m; count bands, do not type-ID.",
		sourceHint: "Planet / Maxar when available; Sentinel-2 for pad churn only"
	},
	{
		id: "dirt-runway",
		kind: "airfield",
		label: "New or disused dirt strip",
		why: "AfriMEOSINT-style work often flags late-built dirt runways near camps that later go quiet.",
		sourceHint: "Sentinel-2 time series; compare dry-season clears"
	},
	{
		id: "drone-shelter",
		kind: "airfield",
		label: "Shelter excavation / new hangar pads",
		why: "Fresh scrape, berms, or rectangular pads near military apron sections show before roofs finish.",
		sourceHint: "High-res preferred; Sentinel-2 catches bare-earth change"
	},
	{
		id: "sam-radar",
		kind: "compound",
		label: "Circular / star SAM layouts, radar dishes, revetted bunkers",
		why: "Compound expansion posts call out SAM rings, radar, ammo berms, field hospitals as a set.",
		sourceHint: "High-res; do not invent from 10 m alone"
	},
	{
		id: "tent-camp",
		kind: "compound",
		label: "Tentage / temporary roofing clusters",
		why: "Mercenary / logistics camps near airports show as dense light roofs vs empty scrub.",
		sourceHint: "Planet / high-res; corroborate with open reporting"
	},
	{
		id: "substation",
		kind: "damage",
		label: "Power transformer / substation scarring",
		why: "RSF/SAF drone-strike threads often confirm knocked transformers and blackout claims.",
		sourceHint: "Pre/post Copernicus; look for dark stain + bent buswork shadows"
	},
	{
		id: "fuel-depot",
		kind: "damage",
		label: "Fuel / petrol storage hit or burn ring",
		why: "Market and depot strikes (e.g. Abyei-style claims) show scorch rings and tank shadows gone.",
		sourceHint: "Pre/post optical; FIRMS as cue only"
	},
	{
		id: "burnt-convoy",
		kind: "damage",
		label: "Linear burnt vehicle remnants",
		why: "Social video of burning convoys is checked against sat rows of dark hulls on the same road.",
		sourceHint: "High-res + dated social geolocation"
	},
	{
		id: "smoke-plume",
		kind: "thermal",
		label: "Smoke plumes on / near claim day",
		why: "Same-day smoke near later damage strengthens timing; cloud ≠ inactivity.",
		sourceHint: "VIIRS / true-color browse; FIRMS FRP nearby"
	},
	{
		id: "sand-berm",
		kind: "encircle",
		label: "Sand berm / siege ring growth",
		why: "El Fasher-style reporting tracks berms built over months to encircle a city.",
		sourceHint: "Sentinel-2 monthly mosaic; measure berm length change"
	},
	{
		id: "yard-pack",
		kind: "logistics",
		label: "Vehicle yard packing vs empty apron",
		why: "Logistics surge shows as linear rows; empty after dispersal or strike.",
		sourceHint: "Compare two clear dates same season"
	},
	{
		id: "airlift-corroboration",
		kind: "logistics",
		label: "Cargo airlift / ADS-B corridor (corroboration only)",
		why: "AfriMEOSINT-style posts pair pad imagery with IL-76 / cargo routes — never sole proof.",
		sourceHint: "In-app flights layer + public ADS-B; imagery still required"
	},
	{
		id: "skyline-match",
		kind: "geolocate",
		label: "Skyline / horizon match before trusting the town name",
		why: "Aleph / geo-sleuth style: mountains, towers, river bends must agree with the sat pin.",
		sourceHint: "Worldview + Google Earth tilt; reject gazetteer-only hits"
	},
	{
		id: "osm-geometry",
		kind: "geolocate",
		label: "OSM junction / compound geometry vs still",
		why: "Road topology and footprints beat a single building color match.",
		sourceHint: "OSM layer on + high-res morphology"
	},
	{
		id: "bitemporal-clear",
		kind: "change",
		label: "Two clear dates, same season (ChangeFormer framing)",
		why: "Before/after only counts when both scenes are clear; phenology is not damage.",
		sourceHint: "AUTO CHANGE SCAN + Copernicus pre/post; classical Δ RGB here, not ChangeFormer weights"
	},
	{
		id: "swir-burn",
		kind: "change",
		label: "SWIR / NBR for burn rings after FIRMS cue",
		why: "Thermal anomaly first, then SWIR darkening — RGB alone misreads shadow.",
		sourceHint: "EO Browser SWIR + NBR custom-script; FIRMS window"
	}
];
/** Short practice patterns — observation language only. */
var LOOK_EXAMPLES = [
	{
		id: "substation-strike",
		title: "Claim: drone hit on a power substation",
		pattern: "Paste the claim → Find the town → open Copernicus pre/post → check transformers.",
		lookFor: [
			"Darkened / collapsed transformer yard vs prior clear day",
			"Nearby fuel tanks or petrol depots also scarred",
			"FIRMS or smoke the strike window (absence ≠ miss)"
		],
		refs: [
			{
				label: "@AfriMEOSINT (X)",
				href: "https://x.com/AfriMEOSINT"
			},
			{
				label: "Copernicus Browser",
				href: "https://browser.dataspace.copernicus.eu/"
			},
			{
				label: "EOS LandViewer",
				href: "https://eos.com/landviewer/"
			}
		]
	},
	{
		id: "berm-encircle",
		title: "Claim: city encircled / berm building",
		pattern: "Fly the city edge → monthly Sentinel clears → measure berm growth; do not invent bodies at 10 m.",
		lookFor: [
			"Continuous sand berm or trench line advancing over weeks",
			"Fresh scrape scars along the ring",
			"Smoke clusters inside the ring on assault days (separate high-res / NGO imagery for atrocity claims)"
		],
		refs: [{
			label: "France 24 / Yale HRL El Fasher coverage",
			href: "https://www.france24.com/en/africa/20251031-sudan-photos-videos-el-fasher-massacres-rsf"
		}, {
			label: "@AfriMEOSINT (X)",
			href: "https://x.com/AfriMEOSINT"
		}]
	},
	{
		id: "dirt-strip-camp",
		title: "Claim: new dirt runway or camp near Nyala / South Darfur",
		pattern: "Gazetteer → Find → time-series for a strip that appears then goes disused.",
		lookFor: [
			"Linear cleared strip with turnaround scars",
			"Tent clusters or light roofs within a few km",
			"Later vegetation reclaim or tire tracks gone (disused)"
		],
		refs: [{
			label: "@AfriMEOSINT (X)",
			href: "https://x.com/AfriMEOSINT"
		}, {
			label: "Clandestine runways dataset (Sentinel-2 / Zindi)",
			href: "https://www.kaggle.com/datasets/iyeleon/clandenstine-runways-yolo-segmentation-dataset"
		}]
	},
	{
		id: "compound-expansion",
		title: "Claim: foreign / PMPF / UAV base expansion",
		pattern: "Pin the HQ → high-res if you have it → checklist SAM/radar/bunkers as morphology, not ownership.",
		lookFor: [
			"New bermed pads, circular launch layouts, dish shadows",
			"Excavation around hangar / UCAV shelters",
			"Corroborate with open flight or press — imagery alone ≠ operator ID"
		],
		refs: [{
			label: "@AfriMEOSINT (X)",
			href: "https://x.com/AfriMEOSINT"
		}, {
			label: "Georgetown: airfield activity indicators",
			href: "https://guspatial.org/research/flight-operations/"
		}]
	}
];
var LOOK_DATASETS = [
	{
		id: "awesome-sentinel-2",
		name: "awesome-sentinel-2 (viewer / tool index)",
		use: "Curated S2 downloaders + viewers. Still useful today: EOS LandViewer, Sentinel Hub EO Browser (true / false color / NDVI). Sentinel Playground now redirects to Copernicus and drops the pin — use Copernicus Browser or EO Browser instead.",
		href: "https://github.com/ungarj/awesome-sentinel-2",
		license: "CC0"
	},
	{
		id: "clandestine-runways",
		name: "Clandestine / open runways (YOLO + masks)",
		use: "Practice spotting dirt and sealed strips on Sentinel-2 10 m patches.",
		href: "https://www.kaggle.com/datasets/iyeleon/clandenstine-runways-yolo-segmentation-dataset",
		license: "MIT (Zindi-derived)"
	},
	{
		id: "military-base-kaggle",
		name: "Military base detection (Kaggle)",
		use: "Coarse compound vs non-compound patches for detector practice.",
		href: "https://www.kaggle.com/datasets/srishtigupta2003/military-base-detection-dataset",
		license: "MIT"
	},
	{
		id: "bellingcat-rs4osint",
		name: "Bellingcat RS4OSINT — object detection chapter",
		use: "Tutorial path for training YOLO on free Sentinel/Planet ship labels (method transfer).",
		href: "https://bellingcat.github.io/RS4OSINT/C5_Object_Detection.html",
		license: "Tutorial / linked dataset terms"
	},
	{
		id: "georgetown-airfields",
		name: "Georgetown Spatial Lab — airfield indicators",
		use: "Rubric: apron vs shelter occupancy, fuel/munitions vehicle clusters, dispersal pads.",
		href: "https://guspatial.org/research/flight-operations/",
		license: "Public research write-up"
	},
	{
		id: "osint-blog-sat",
		name: "Satellite imagery OSINT field guide",
		use: "Resolution limits, dating, change detection traps (10 m cannot ID cars).",
		href: "https://osintblog.com/blog/satellite-imagery-osint",
		license: "Public article"
	},
	{
		id: "sat-imag-list",
		name: "sat-imag star list (full source set)",
		use: "Hamza's curated EO/ML/viewer list — this desk wires viewers + indices; models stay Colab/offline.",
		href: "https://github.com/stars/hamzahelhafdaoui/lists/sat-imag",
		license: "Upstream per repo"
	},
	{
		id: "awesome-spectral",
		name: "awesome-spectral-indices",
		use: "NDVI / NDWI / NBR / NDMI formulas used in Find spectral chips.",
		href: "https://github.com/awesome-spectral-indices/awesome-spectral-indices",
		license: "MIT"
	},
	{
		id: "nasa-worldview",
		name: "NASA Worldview (GIBS)",
		use: "Dated VIIRS + HLS browse deep-linked from every Find pin.",
		href: "https://github.com/nasa-gibs/worldview",
		license: "NASA open source"
	},
	{
		id: "changeformer",
		name: "ChangeFormer (method citation)",
		use: "Transformer change-detection paper/code — framing only; sitroom runs classical Δ + AUTO CHANGE SCAN.",
		href: "https://github.com/wgcban/ChangeFormer",
		license: "Upstream"
	},
	{
		id: "ships-sat-datasets",
		name: "Satellite imagery datasets containing ships",
		use: "Ship-label practice for AIS-gap corridors — never cargo or arms claims from hull class.",
		href: "https://github.com/jasonmanesis/Satellite-Imagery-Datasets-Containing-Ships",
		license: "Upstream per dataset"
	},
	{
		id: "chrieke-sat-datasets",
		name: "awesome-satellite-imagery-datasets",
		use: "Labeled EO datasets for Path B/C practice outside the browser.",
		href: "https://github.com/chrieke/awesome-satellite-imagery-datasets",
		license: "CC0 / upstream"
	},
	{
		id: "torchgeo",
		name: "TorchGeo",
		use: "PyTorch EO datasets/models for Colab — not a sitroom runtime dependency.",
		href: "https://github.com/torchgeo/torchgeo",
		license: "MIT"
	},
	{
		id: "sidl-techniques",
		name: "satellite-image-deep-learning / techniques",
		use: "Playbook already mapped onto chip / cloud / change / weak-label techniques in-app.",
		href: "https://github.com/satellite-image-deep-learning/techniques",
		license: "Upstream"
	},
	{
		id: "aleph-geoloc",
		name: "Aleph (photo geolocation patterns)",
		use: "Checklist cues only (skyline, OSM geometry) — agent runtime not embedded.",
		href: "https://github.com/Belluxx/Aleph",
		license: "Upstream"
	},
	{
		id: "geo-sleuth",
		name: "geo-sleuth",
		use: "Geolocation sleuth steps folded into Find lookbook GEOLOCATE cues.",
		href: "https://github.com/Oldcircle/geo-sleuth",
		license: "Upstream"
	}
];
/** Flat checklist strings for the imagery hunt card. */
var PAD_CONFIRM_CHECKLIST = LOOK_CUES.map((c) => c.label);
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
var searchPlaces = createServerFn({ method: "GET" }).inputValidator((data) => ({ q: String(data?.q ?? "").trim().slice(0, 160) })).handler(createSsrRpc("33d678bbd3293e97edbdec6667561944b41aad741d99f3636ecf3eadf833e3e1"));
var HUNTS = [
	{
		id: "bda",
		short: "BDA",
		label: "Damage / BDA",
		look: "Roof scrape, scorch, FIRMS on structure, catalog damaged. Not a strike call."
	},
	{
		id: "cargo",
		short: "CARGO",
		label: "Cargo / logistics",
		look: "Yards, cargo-typical airframes, car-carriers, apron objects. Type ≠ payload."
	},
	{
		id: "air",
		short: "AIR",
		label: "Airfields & strips",
		look: "Aprons, unlisted strips, hangars, cargo-typical overflight."
	},
	{
		id: "sea",
		short: "SEA",
		label: "Ports & ships",
		look: "AIS-typical near public ports, new yard geometry. Not a cargo claim."
	},
	{
		id: "veh",
		short: "VEH",
		label: "Vehicle parks",
		look: "Compact-object clusters, parking grids, technicals-typical. 30 m cannot ID type."
	},
	{
		id: "pad",
		short: "PAD",
		label: "Compounds / pads",
		look: "Bermed compounds, tents, staging pads. Morphology, not occupancy."
	},
	{
		id: "irreg",
		short: "IRREG",
		label: "Non-army pads",
		look: "ETH/TCD compounds and strips not labeled national army."
	},
	{
		id: "berm",
		short: "BERM",
		label: "Earthworks",
		look: "Linear HV, new berms, revetments, fighting-position geometry."
	},
	{
		id: "pol",
		short: "POL",
		label: "Fuel / storage",
		look: "Tank farms, bladders, tanker-typical airframes, refinery heat."
	},
	{
		id: "camp",
		short: "CAMP",
		label: "Camps",
		look: "Tent grids vs IDP baseline. Do not relabel humanitarian as military."
	},
	{
		id: "xing",
		short: "XING",
		label: "Crossings / bridges",
		look: "Border posts, river crossings, new tracks to the line."
	},
	{
		id: "thrm",
		short: "THRM",
		label: "Thermal",
		look: "Non-ag FIRMS, night clusters, industrial heat. Not a strike feed."
	},
	{
		id: "track",
		short: "TRACK",
		label: "Desert tracks / wells",
		look: "Well stops, dust corridors, remote pads on Libya–Chad–Darfur lines."
	},
	{
		id: "fx",
		short: "FX",
		label: "Foreign-linked nodes",
		look: "Public UAE / Assab / Berbera / Kufra / Dhafra pins. Pin ≠ cargo."
	},
	{
		id: "osm",
		short: "OSM",
		label: "Uncatalogued features",
		look: "OSM-AI-helper: existing / new / missed vs volunteered OSM. Not a secret-base finder."
	},
	{
		id: "wire",
		short: "WIRE",
		label: "Reporting cues",
		look: "News / GDELT / @AfriMEOSINT geocoded as leads, not facts."
	},
	{
		id: "saf",
		short: "SAF",
		label: "SAF-typical picture",
		look: "Formal garrisons, airbases, Nile rear. Compiled control, not occupancy."
	},
	{
		id: "rsf",
		short: "RSF",
		label: "RSF-typical picture",
		look: "Non-SAF compounds, technicals parks, converted yards. Indicators-and-patterns — not ownership."
	},
	{
		id: "chain",
		short: "CHAIN",
		label: "Movement chain",
		look: "Arrival → staging → hub → operational area. Libya–Darfur and Ethiopia–Kurmuk. Chain incomplete until observed."
	}
];
Object.fromEntries(HUNTS.map((h) => [h.id, h]));
var WIRE = [
	["bda", /\b(strike|airstrike|shelling|bombard|artillery|destroyed|rubble|burned|scorch|bda|damage)\b/i],
	["cargo", /\b(airlift|il-?76|c-?17|c-?130|cargo|convoy|shipment|logistics|supply|ammunition|arms)\b/i],
	["air", /\b(drone|uav|runway|apron|hangar|aircraft|airfield|airstrip)\b/i],
	["sea", /\b(port|vessel|ship|dhow|freighter|ais|harbour|harbor)\b/i],
	["veh", /\b(technical|pickup|armour|armor|tank|vehicle|ifv|apc)\b/i],
	["pad", /\b(base|compound|barrack|garrison|outpost|staging)\b/i],
	["berm", /\b(berm|trench|earthwork|fortif|revetment|fighting position)\b/i],
	["pol", /\b(fuel|diesel|petrol|pol|refinery|bladder|depot)\b/i],
	["camp", /\b(camp|idp|displac|tent|shelter)\b/i],
	["xing", /\b(crossing|border|bridge|checkpoint|frontier)\b/i],
	["fx", /\b(uae|emirati|abu dhabi|assab|berbera|kufra|dhafra|wagner|africa corps|pecotox)\b/i],
	["irreg", /\b(makeshift|unofficial|non-army|militia|rsf rear)\b/i],
	["saf", /\b(saf|sudanese armed|sudan army|army garrison)\b/i],
	["rsf", /\b(rsf|rapid support|hemedti|paramilitary)\b/i],
	["chain", /\b(convoy|airbridge|resupply|staging|kufra|asosa|libya.?sudan|movement chain)\b/i]
];
function matchHunts(text) {
	const out = [];
	for (const [id, re] of WIRE) if (re.test(text)) out.push(id);
	return out;
}
function huntsFromKlass(klass) {
	switch (klass) {
		case "possible_damage": return ["bda"];
		case "cargo_yard": return ["cargo"];
		case "airfield_activity": return ["air"];
		case "maritime": return ["sea"];
		case "vehicle_park": return ["veh"];
		case "base_compound": return ["pad"];
		case "irregular_pad": return ["irreg", "pad"];
		case "earthwork": return ["berm"];
		case "pol_storage": return ["pol"];
		case "camp_grid": return ["camp"];
		case "crossing_cue": return ["xing"];
		case "thermal_cluster": return ["thrm"];
		case "corridor_track": return ["track"];
		case "osm_gap": return ["osm"];
		case "reporting_cue": return ["wire"];
		case "burn_scar": return ["bda"];
		case "wreck_air": return ["bda", "air"];
		case "wreck_bldg": return ["bda"];
		case "camp_buildup": return [
			"camp",
			"pad",
			"veh",
			"irreg"
		];
		default: return ["pad"];
	}
}
var FX_RE = /uae|emirati|dhafra|minhad|jebel ali|fujairah|assab|berbera|bosaso|kufra|al khadim|dp world/i;
function isForeignLinked(s) {
	return FX_RE.test(`${s.name} ${s.notes} ${s.admin2}`);
}
/** RSF-associated watchlist from public reporting + archive pins. Occupancy not claimed. */
var RSF_WATCH = [
	{
		id: "rw-hsnn",
		siteId: "hsnn",
		name: "Nyala Airport",
		lat: 12.0535,
		lon: 24.9562,
		place: "South Darfur",
		why: "airfield",
		note: "Open reporting treats Nyala as an RSF-associated air hub. Apron change and nearby published SAM reporting are the watch, not occupancy from this desk.",
		sourceLabel: "archive + @AfriMEOSINT",
		lastSeen: "2026-09-08",
		watch: "primary"
	},
	{
		id: "rw-nyala-sam",
		siteId: "nyala-sam",
		name: "Nyala Airport — published SAM site",
		lat: 12.061,
		lon: 24.962,
		place: "South Darfur",
		why: "sam-reporting",
		note: "@AfriMEOSINT (Apr 2025) described TELs and C2-typical vehicles near Nyala Airport, later named as FK-2000-typical SHORAD. Pin is the published location. Not a weapons identification from this desk.",
		sourceLabel: "@AfriMEOSINT (X)",
		sourceUrl: "https://x.com/AfriMEOSINT/status/1912460578028745036",
		lastSeen: "2025-04-16",
		watch: "primary"
	},
	{
		id: "rw-hsfs",
		siteId: "hsfs",
		name: "El Fasher Airport",
		lat: 13.6148,
		lon: 25.3246,
		place: "North Darfur",
		why: "control-reporting",
		note: "Late-2025 open reporting described a change of control in El Fasher. Watch the airfield, Saudi Hospital, and Zamzam as civilian-harm / logistics nodes.",
		sourceLabel: "archive",
		lastSeen: "2026-09-06",
		watch: "primary"
	},
	{
		id: "rw-hsgn",
		siteId: "hsgn",
		name: "El Geneina Airport",
		lat: 13.4817,
		lon: 22.4657,
		place: "West Darfur",
		why: "airfield",
		note: "West Darfur strip on the Adré corridor. Vehicle parks here are logged, not typed.",
		sourceLabel: "archive",
		lastSeen: "2026-09-03",
		watch: "primary"
	},
	{
		id: "rw-se-libya",
		siteId: "se-libya-camp",
		name: "SE Libya desert camp (approx.)",
		lat: 22.35,
		lon: 23.05,
		place: "Kufra approaches, Libya",
		why: "published-camp",
		note: "@AfriMEOSINT (Jun 2026 stills, posted 13 Sep): ~300 technicals, fuel/water trailers, container trucks described as staged before a Kordofan push. Coordinates approximate. RSF-linked in that reporting — movement into Sudan not shown here.",
		sourceLabel: "@AfriMEOSINT (X)",
		sourceUrl: "https://x.com/AfriMEOSINT/status/2098986948584980880",
		lastSeen: "2026-06-01",
		watch: "primary"
	},
	{
		id: "rw-subul",
		siteId: "subul-salam",
		name: "Subul al-Salam compound (Kufra)",
		lat: 24.22,
		lon: 23.28,
		place: "Kufra, Libya",
		why: "rear-logistics",
		note: "LNA-mapped battalion compound. @AfriMEOSINT logged technicals/trailers massing Aug–8 Sep plus two new structures. Not an RSF identification. Change is the observation on the Libya–Darfur approach.",
		sourceLabel: "@AfriMEOSINT (X)",
		sourceUrl: "https://x.com/AfriMEOSINT/status/2098588375158497766",
		lastSeen: "2026-09-08",
		watch: "approach"
	},
	{
		id: "rw-kufra",
		siteId: "kufra-afld",
		name: "Kufra / Al Jawf Airport",
		lat: 24.1787,
		lon: 23.314,
		place: "Libya",
		why: "rear-logistics",
		note: "8 Sep stills: ~3 IL-76TD-typical + ATR-72-typical on the apron. Cargo traffic is a watch, type ≠ payload.",
		sourceLabel: "@AfriMEOSINT (X)",
		sourceUrl: "https://x.com/AfriMEOSINT/status/2098546872570851768",
		lastSeen: "2026-09-08",
		watch: "approach"
	},
	{
		id: "rw-amdjarass",
		siteId: "amdjarass",
		name: "Amdjarass airstrip (Chad)",
		lat: 15.97096,
		lon: 22.77059,
		place: "Ennedi-Est, Chad",
		why: "rear-logistics",
		note: "Open reporting names Amdjarass in RSF-rear / UAE-linked logistics stories. Pin is the public strip.",
		sourceLabel: "archive",
		lastSeen: "2026-09-01",
		watch: "approach"
	},
	{
		id: "rw-adre",
		siteId: "adre",
		name: "Adré humanitarian hub (Chad)",
		lat: 13.526,
		lon: 22.198,
		place: "Ouaddaï, Chad",
		why: "border-node",
		note: "Humanitarian baseline first. Staging on the Geneina approach is logged separately from the camp.",
		sourceLabel: "archive",
		lastSeen: "2026-09-01",
		watch: "approach"
	},
	{
		id: "rw-haso",
		siteId: "haso",
		name: "Asosa Airport (HASO)",
		lat: 10.0186,
		lon: 34.586,
		place: "Benishangul-Gumuz, Ethiopia",
		why: "rear-logistics",
		note: "Blue Nile approach. Sentinel-2 sequence 20 Aug–7 Sep: ~4 IL-76TD-typical on the apron. Open reporting links some rotations to Al Ain. Airbridge is a hypothesis until a chain into Sudan is shown.",
		sourceLabel: "@AfriMEOSINT (X)",
		sourceUrl: "https://x.com/AfriMEOSINT/status/2098462642910220459",
		lastSeen: "2026-09-07",
		watch: "primary"
	},
	{
		id: "rw-asosa-endf",
		siteId: "asosa-endf",
		name: "Asosa outskirts compound",
		lat: 10.05,
		lon: 34.55,
		place: "Ethiopia / Blue Nile approach",
		why: "published-camp",
		note: "Planet/Airbus posts: technicals, car-carriers, tents, fuel tanks. Default actor undetermined Ethiopian or other local until a movement chain is shown.",
		sourceLabel: "archive OSINT",
		lastSeen: "2026-05-21",
		watch: "primary"
	},
	{
		id: "rw-menge",
		siteId: "menge",
		name: "Menge approaches",
		lat: 10.65,
		lon: 34.77,
		place: "Ethiopia / Blue Nile",
		why: "border-node",
		note: "Rural strip east of Asosa on the Kurmuk corridor. Berms/tents logged as change — not an army ID.",
		sourceLabel: "archive",
		lastSeen: "2026-08-20",
		watch: "approach"
	},
	{
		id: "rw-kurmuk",
		name: "Kurmuk approaches",
		lat: 10.55,
		lon: 34.28,
		place: "Blue Nile State",
		why: "border-node",
		note: "Eastern front town. Telegram control-map updates in 2026 described RSF/SPLM-N pressure. Watch pads on both sides of the line.",
		sourceLabel: "archive reporting",
		lastSeen: "2026-03-23",
		watch: "primary"
	}
];
var WHY_LABEL = {
	"control-reporting": "Control reporting",
	"rear-logistics": "Rear / logistics",
	"published-camp": "Published camp",
	"sam-reporting": "Published SAM cue",
	airfield: "Airfield",
	"border-node": "Border node"
};
function rsfWatchResolved() {
	return RSF_WATCH.map((w) => {
		const site = w.siteId ? SITES.find((s) => s.id === w.siteId) : void 0;
		return {
			...w,
			lat: site?.lat ?? w.lat,
			lon: site?.lon ?? w.lon
		};
	});
}
/**
* Autonomous OSINT-journalist hunt desk.
* Seeds blank-tile sweeps and fusion leads the way a military-OSINT reporter
* would work a night: rear pads, desert camps, strike/scrape cues, corridor chains.
* Observation language only. Not fire-control. HITL required on every auto flag.
*/
/**
* Priority AOIs a Sudan-corridor desk actually works.
* Includes Ethiopia (Blue Nile approach), SE Libya / Kufra, Chad border,
* Darfur, Kordofan, and known BDA theaters.
*/
var DESK_SECTORS = [
	{
		id: "khartoum-bda",
		name: "Khartoum / Omdurman BDA",
		west: 32.2,
		south: 15.35,
		east: 32.75,
		north: 15.85,
		step: .08,
		mode: "bda",
		weight: 5,
		tags: ["bda", "saf"]
	},
	{
		id: "fasher-bda",
		name: "El Fasher BDA ring",
		west: 25.15,
		south: 13.45,
		east: 25.55,
		north: 13.8,
		step: .07,
		mode: "bda",
		weight: 5,
		tags: [
			"bda",
			"rsf",
			"camp"
		]
	},
	{
		id: "nyala-bda",
		name: "Nyala BDA / apron",
		west: 24.85,
		south: 11.95,
		east: 25.15,
		north: 12.2,
		step: .06,
		mode: "bda",
		weight: 5,
		tags: [
			"bda",
			"rsf",
			"air"
		]
	},
	{
		id: "geneina-bda",
		name: "Geneina scrape ring",
		west: 22.3,
		south: 13.35,
		east: 22.6,
		north: 13.6,
		step: .07,
		mode: "bda",
		weight: 4,
		tags: ["bda", "rsf"]
	},
	{
		id: "wad-madani-bda",
		name: "Wad Madani belt",
		west: 33.35,
		south: 14.25,
		east: 33.65,
		north: 14.55,
		step: .08,
		mode: "bda",
		weight: 3,
		tags: ["bda"]
	},
	{
		id: "se-libya-camp",
		name: "SE Libya published camp box",
		west: 22.5,
		south: 21.9,
		east: 23.6,
		north: 22.8,
		step: .09,
		mode: "desert",
		weight: 6,
		tags: [
			"camp",
			"rsf",
			"chain",
			"veh"
		]
	},
	{
		id: "kufra-apron",
		name: "Kufra / Al Jawf apron",
		west: 23.05,
		south: 23.95,
		east: 23.55,
		north: 24.4,
		step: .08,
		mode: "desert",
		weight: 5,
		tags: [
			"air",
			"cargo",
			"chain",
			"fx"
		]
	},
	{
		id: "kufra-south",
		name: "Kufra→Darfur tracks",
		west: 22.6,
		south: 21.2,
		east: 24.5,
		north: 23.9,
		step: .22,
		mode: "desert",
		weight: 4,
		tags: [
			"track",
			"chain",
			"rsf"
		]
	},
	{
		id: "subul-salam",
		name: "Subul al-Salam approaches",
		west: 23.05,
		south: 24,
		east: 23.5,
		north: 24.4,
		step: .08,
		mode: "desert",
		weight: 4,
		tags: [
			"pad",
			"veh",
			"chain"
		]
	},
	{
		id: "asosa-apron",
		name: "Asosa apron / IL-76 watch",
		west: 34.4,
		south: 9.85,
		east: 34.75,
		north: 10.2,
		step: .07,
		mode: "desert",
		weight: 6,
		tags: [
			"air",
			"cargo",
			"chain",
			"irreg"
		]
	},
	{
		id: "asosa-outskirts",
		name: "Asosa outskirts compounds",
		west: 34.35,
		south: 9.9,
		east: 34.8,
		north: 10.35,
		step: .08,
		mode: "desert",
		weight: 5,
		tags: [
			"camp",
			"veh",
			"irreg",
			"pad"
		]
	},
	{
		id: "menge-corridor",
		name: "Menge / Kurmuk approaches",
		west: 34.4,
		south: 10.3,
		east: 35,
		north: 10.9,
		step: .1,
		mode: "desert",
		weight: 5,
		tags: [
			"pad",
			"irreg",
			"chain",
			"xing"
		]
	},
	{
		id: "kurmuk-town",
		name: "Kurmuk unofficial-compound hunt",
		west: 34.15,
		south: 10.4,
		east: 34.45,
		north: 10.7,
		step: .06,
		mode: "desert",
		weight: 6,
		tags: [
			"irreg",
			"pad",
			"xing",
			"chain",
			"veh"
		]
	},
	{
		id: "blue-nile",
		name: "Blue Nile / Kurmuk Sudan side",
		west: 33.9,
		south: 10.2,
		east: 34.5,
		north: 11,
		step: .09,
		mode: "desert",
		weight: 5,
		tags: [
			"rsf",
			"pad",
			"camp",
			"xing"
		]
	},
	{
		id: "bahir-dar",
		name: "Bahir Dar shelter belt",
		west: 37.25,
		south: 11.45,
		east: 37.55,
		north: 11.75,
		step: .08,
		mode: "urban",
		weight: 3,
		tags: ["camp", "irreg"]
	},
	{
		id: "adre-amd",
		name: "Adré–Amdjarass corridor",
		west: 21.3,
		south: 13.2,
		east: 22.75,
		north: 16.2,
		step: .2,
		mode: "desert",
		weight: 4,
		tags: [
			"xing",
			"chain",
			"fx",
			"camp"
		]
	},
	{
		id: "amdjarass",
		name: "Amdjarass strip ring",
		west: 22.55,
		south: 15.8,
		east: 22.95,
		north: 16.15,
		step: .07,
		mode: "desert",
		weight: 4,
		tags: [
			"air",
			"fx",
			"chain"
		]
	},
	{
		id: "goz-beida",
		name: "Goz Beida approaches",
		west: 21.2,
		south: 12.05,
		east: 21.7,
		north: 12.45,
		step: .08,
		mode: "desert",
		weight: 3,
		tags: ["camp", "xing"]
	},
	{
		id: "n-darfur-out",
		name: "N Darfur wadis / pads",
		west: 24.2,
		south: 13,
		east: 26.4,
		north: 14.6,
		step: .18,
		mode: "desert",
		weight: 4,
		tags: [
			"rsf",
			"camp",
			"veh",
			"berm"
		]
	},
	{
		id: "s-darfur-out",
		name: "S Darfur ring",
		west: 24,
		south: 11.3,
		east: 25.8,
		north: 12.6,
		step: .16,
		mode: "desert",
		weight: 4,
		tags: [
			"rsf",
			"camp",
			"veh"
		]
	},
	{
		id: "w-kordofan",
		name: "W Kordofan tracks",
		west: 27,
		south: 11,
		east: 30,
		north: 13.4,
		step: .25,
		mode: "desert",
		weight: 3,
		tags: [
			"rsf",
			"track",
			"veh"
		]
	},
	{
		id: "el-obeid",
		name: "El Obeid / Kordofan hub",
		west: 29.9,
		south: 12.9,
		east: 30.5,
		north: 13.4,
		step: .09,
		mode: "urban",
		weight: 3,
		tags: [
			"pad",
			"cargo",
			"rsf"
		]
	},
	{
		id: "babanusa",
		name: "Babanusa approaches",
		west: 27.9,
		south: 11.1,
		east: 28.5,
		north: 11.55,
		step: .09,
		mode: "desert",
		weight: 3,
		tags: [
			"rsf",
			"track",
			"pad"
		]
	},
	{
		id: "port-sudan",
		name: "Port Sudan yards",
		west: 36.8,
		south: 19.1,
		east: 37.4,
		north: 19.8,
		step: .1,
		mode: "urban",
		weight: 3,
		tags: [
			"cargo",
			"sea",
			"saf"
		]
	},
	{
		id: "dongola",
		name: "Dongola north pads",
		west: 30.2,
		south: 18.75,
		east: 31.2,
		north: 19.65,
		step: .14,
		mode: "desert",
		weight: 2,
		tags: ["pad", "saf"]
	},
	{
		id: "white-nile",
		name: "Kosti / Rabak yards",
		west: 32.3,
		south: 12.9,
		east: 32.9,
		north: 13.5,
		step: .1,
		mode: "urban",
		weight: 2,
		tags: ["camp", "cargo"]
	},
	{
		id: "wadi-seidna",
		name: "Wadi Sayyidna hangars",
		west: 32.45,
		south: 15.7,
		east: 32.65,
		north: 15.9,
		step: .05,
		mode: "bda",
		weight: 4,
		tags: [
			"bda",
			"air",
			"saf"
		]
	}
];
function cellKey$1(lat, lon) {
	return `${lat.toFixed(3)}:${lon.toFixed(3)}`;
}
/** Rotate through priority cells so each DET cycle looks at a fresh slice. */
function deskSweepCells(known, budget = 36) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const sector of DESK_SECTORS) for (let lat = sector.south + sector.step / 2; lat < sector.north; lat += sector.step) for (let lon = sector.west + sector.step / 2; lon < sector.east; lon += sector.step) {
		const k = cellKey$1(lat, lon);
		if (seen.has(k)) continue;
		if (nearest(lat, lon, known, 5)) continue;
		seen.add(k);
		out.push({
			lat,
			lon,
			sector
		});
	}
	const slot = Math.floor(Date.now() / 75e3);
	return out.map((c, i) => ({
		c,
		k: (i * 19 + slot * 31) % 1009 - c.sector.weight * 40
	})).sort((a, b) => a.k - b.k).map((x) => x.c).slice(0, budget);
}
/** Geographic corridor tags for a lat/lon — public-reporting context, not ownership. */
function corridorTags(lat, lon) {
	const tags = /* @__PURE__ */ new Set();
	for (const s of DESK_SECTORS) if (lon >= s.west && lon <= s.east && lat >= s.south && lat <= s.north) for (const t of s.tags) tags.add(t);
	const watch = nearest(lat, lon, RSF_WATCH.map((w) => ({
		...w,
		lat: w.lat,
		lon: w.lon
	})), 35);
	if (watch) {
		tags.add("rsf");
		tags.add("wire");
		if (watch.item.why === "published-camp" || watch.item.why === "rear-logistics") {
			tags.add("camp");
			tags.add("chain");
		}
		if (watch.item.why === "sam-reporting" || watch.item.why === "airfield") tags.add("air");
		if (watch.item.why === "border-node") tags.add("xing");
	}
	return [...tags];
}
function rsfWatchPins() {
	return RSF_WATCH;
}
function inLibya(lat, lon) {
	return lon >= 9 && lon <= 25.5 && lat >= 19.5 && lat <= 33;
}
function deskRegionLabel(lat, lon) {
	if (lon >= 34.1 && lon <= 42.5 && lat >= 8.5 && lat <= 14.9) return "Ethiopia";
	if (lon >= 13.5 && lon <= 24 && lat >= 11 && lat <= 23.5) return "Chad";
	if (inLibya(lat, lon)) return "Libya";
	if (lon >= 21.5 && lon <= 27.5 && lat >= 11 && lat <= 15.5) return "Darfur";
	if (lon >= 27 && lon <= 32 && lat >= 10.5 && lat <= 14.5) return "Kordofan";
	if (lon >= 33.5 && lon <= 35.2 && lat >= 9.8 && lat <= 11.5) return "Blue Nile";
	return null;
}
/**
* Checklist a military-OSINT journalist works. DET maps morphology + feeds onto these.
* Containers alone are never arms transfers. Unofficial Kurmuk compounds are not
* automatically RSF. Damage is “consistent with air/drone strike” unless attributed.
*/
var IP_INDICATORS = [
	{
		id: "non-saf-compound",
		family: "site",
		short: "Non-SAF compound",
		look: "Compound outside formal SAF garrisons near roads, airports, warehouses, industrial zones, border crossings, or former paramilitary facilities.",
		maxAlone: 1,
		hunts: [
			"pad",
			"rsf",
			"irreg"
		]
	},
	{
		id: "new-occupy",
		family: "site",
		short: "New occupation cues",
		look: "Vehicle buildup, defensive berms, checkpoints, guard posts, trenching, revetments, or perimeter change at a previously quiet site.",
		maxAlone: 2,
		hunts: [
			"berm",
			"veh",
			"pad",
			"rsf"
		]
	},
	{
		id: "converted-yard",
		family: "site",
		short: "Converted facility",
		look: "Warehouse, farm, commercial yard, or abandoned facility showing military-use morphology (security, parking grids, tents).",
		maxAlone: 1,
		hunts: [
			"pad",
			"cargo",
			"camp",
			"rsf"
		]
	},
	{
		id: "technical-park",
		family: "site",
		short: "Technicals / transport park",
		look: "High concentration of pickup/technical-typical, APC-typical, fuel tankers, cargo trucks. Type unresolvable at 10–30 m — log morphology bands.",
		maxAlone: 2,
		hunts: ["veh", "rsf"]
	},
	{
		id: "rapid-expand",
		family: "site",
		short: "Rapid expansion",
		look: "Parking, tent camps, storage, or defensive works expanding over days/weeks on bitemporal chips.",
		maxAlone: 2,
		hunts: [
			"camp",
			"berm",
			"pad",
			"rsf"
		]
	},
	{
		id: "shuttle-link",
		family: "site",
		short: "Site shuttle",
		look: "Repeated vehicle movement between suspected RSF sites and airfields, border routes, ports, depots, or urban front lines.",
		maxAlone: 2,
		hunts: [
			"chain",
			"veh",
			"rsf"
		]
	},
	{
		id: "secured-warehouse",
		family: "armory",
		short: "Secured warehouse",
		look: "Large enclosed warehouse with new berms, blast walls, restricted access — potential weapons/ammo/fuel/drone-equipment storage. Context required.",
		maxAlone: 1,
		hunts: [
			"pol",
			"pad",
			"berm",
			"rsf"
		]
	},
	{
		id: "container-stack",
		family: "armory",
		short: "Container / shed stack",
		look: "Container stacks, covered storage, new sheds, unusual truck traffic. Containers alone ≠ arms — need military security, escort, or RSF-area link.",
		maxAlone: 1,
		hunts: [
			"cargo",
			"pol",
			"rsf"
		]
	},
	{
		id: "dispersed-storage",
		family: "armory",
		short: "Dispersed / revetted storage",
		look: "Trenches, hardened shelters, revetted parking, dispersed lots that may reduce airstrike vulnerability.",
		maxAlone: 2,
		hunts: [
			"berm",
			"pol",
			"bda",
			"rsf"
		]
	},
	{
		id: "cargo-air-meet",
		family: "air",
		short: "Aircraft → trucks",
		look: "Cargo-typical airframe at civilian/secondary field; trucks, forklifts, fuel, security soon after. Key Q: where do vehicles go next?",
		maxAlone: 2,
		hunts: [
			"air",
			"cargo",
			"chain",
			"rsf"
		]
	},
	{
		id: "strip-improve",
		family: "air",
		short: "Strip improvement",
		look: "Sudden runway/taxiway/parking/fuel/access-road work at remote or nonstandard strips.",
		maxAlone: 2,
		hunts: [
			"air",
			"pad",
			"chain"
		]
	},
	{
		id: "dirt-strip",
		family: "air",
		short: "Dirt / improvised strip",
		look: "Cleared ground long enough for fixed-wing near RSF-held areas, supply corridors, or isolated hubs.",
		maxAlone: 1,
		hunts: [
			"air",
			"irreg",
			"chain"
		]
	},
	{
		id: "drone-pad",
		family: "drone",
		short: "Possible drone pad",
		look: "Open compound/farm/strip with temporary shelters, generators, antenna masts, small support convoys — mobile recon/strike-drone team pattern. Low confidence without corroboration.",
		maxAlone: 1,
		hunts: [
			"air",
			"pad",
			"rsf"
		]
	},
	{
		id: "ew-mast",
		family: "drone",
		short: "Antenna / EW cue",
		look: "New mast arrays, directional antennas, generator vehicles near high-value sites. Any jammer call stays low–moderate until identifiable gear or reporting corroborates.",
		maxAlone: 1,
		hunts: [
			"pad",
			"thrm",
			"rsf"
		]
	},
	{
		id: "veh-surge",
		family: "veh",
		short: "Vehicle inventory surge",
		look: "Sudden rise in technicals/APC-typical/military trucks/fuel/recovery vs local baseline. Record first-seen, count band, route, later front movement.",
		maxAlone: 2,
		hunts: [
			"veh",
			"rsf",
			"chain"
		]
	},
	{
		id: "movement-chain",
		family: "veh",
		short: "Movement chain",
		look: "Import/arrival → staging → storage/logistics hub → RSF operational area. Chain incomplete until each hop is observed.",
		maxAlone: 2,
		hunts: [
			"chain",
			"veh",
			"cargo",
			"rsf"
		]
	},
	{
		id: "strike-damage",
		family: "bda",
		short: "Explosive damage",
		look: "Craters, roof loss, burn scars, destroyed vehicles, debris. Prefer: “damage consistent with an air or drone strike” unless timing + claims + reporting attribute it.",
		maxAlone: 2,
		hunts: ["bda", "rsf"]
	},
	{
		id: "post-strike-adapt",
		family: "bda",
		short: "Post-strike adaptation",
		look: "Dispersal into cover/revetments, rapid repair, relocation of logistics, continued traffic after damage.",
		maxAlone: 2,
		hunts: [
			"bda",
			"berm",
			"veh",
			"rsf"
		]
	},
	{
		id: "kurmuk-unofficial",
		family: "kurmuk",
		short: "Kurmuk unofficial compound",
		look: "New/expanded compound outside known ENDF/local security near Kurmuk. Could be Ethiopian federal/regional/militia/commercial/humanitarian — RSF link tentative until movement into Sudan or corroboration.",
		maxAlone: 1,
		hunts: [
			"irreg",
			"pad",
			"xing",
			"chain"
		]
	},
	{
		id: "kurmuk-westbound",
		family: "kurmuk",
		short: "Cargo west to Sudan",
		look: "Cargo arriving at Ethiopia border-area site then moving west toward Sudan; airstrip/cleared launch areas; antenna/generator/mobile C2.",
		maxAlone: 2,
		hunts: [
			"chain",
			"cargo",
			"irreg",
			"xing"
		]
	},
	{
		id: "libya-entry",
		family: "libya",
		short: "Libya→Sudan entry",
		look: "Border tracks, wells, fuel stops, airstrips, logistics settlements; recurrent truck columns with technicals toward Darfur.",
		maxAlone: 2,
		hunts: [
			"track",
			"chain",
			"veh",
			"rsf",
			"fx"
		]
	},
	{
		id: "libya-chain",
		family: "libya",
		short: "Full Libya chain",
		look: "Libyan origin/staging → desert transit → Sudan entry → Darfur logistics hub → RSF-controlled area.",
		maxAlone: 2,
		hunts: [
			"chain",
			"track",
			"rsf",
			"fx",
			"cargo"
		]
	}
];
Object.fromEntries(IP_INDICATORS.map((i) => [i.id, i]));
var IP_FAMILIES = [
	{
		id: "site",
		title: "1 · RSF sites inside Sudan",
		blurb: "Non-SAF compounds, converted yards, technical parks, rapid expansion, shuttles to airfields/borders."
	},
	{
		id: "armory",
		title: "1b · Potential armories / storage",
		blurb: "Secured warehouses, container stacks, dispersed/revetted storage. Containers alone are not arms transfers."
	},
	{
		id: "air",
		title: "2 · Flights / possible air resupply",
		blurb: "Where do aircraft arrive, what ground vehicles meet them, and where do those vehicles go afterward?"
	},
	{
		id: "drone",
		title: "3 · Drones / launch / EW cues",
		blurb: "Open pads with light logistics; antenna/generator clusters. Jammer calls stay low–moderate without corroboration."
	},
	{
		id: "veh",
		title: "4 · Armored & military vehicle movements",
		blurb: "Inventory surges and the chain: arrival → staging → hub → operational area."
	},
	{
		id: "bda",
		title: "5 · Damage to suspected RSF sites",
		blurb: "Explosive damage language without SAF attribution unless timing + claims + reporting support it."
	},
	{
		id: "kurmuk",
		title: "Cross-border · Kurmuk / Ethiopia",
		blurb: "Unofficial compounds near Kurmuk are not automatically RSF-linked."
	},
	{
		id: "libya",
		title: "Cross-border · Libya–Sudan corridor",
		blurb: "Map the desert logistics chain into Darfur — fighters, vehicles, supplies."
	}
];
/** Attribution phrases — never “we found their base” / kill-chain. */
var IP_LANGUAGE = {
	ownership: "Indicators-and-patterns only. No single image proves RSF ownership or intent. Distinguish from SAF garrisons, civilian logistics, and commercial traffic.",
	containers: "Containers/boxes/cargo are potential military logistics only with context (military security, escort, movement into a known RSF area, or consistent link to armed-vehicle concentrations). Containers alone are not evidence of arms transfers.",
	kurmuk: "An unofficial compound near Kurmuk is not automatically RSF-linked. It could be Ethiopian federal, regional, local militia, commercial, humanitarian, or other activity. Treat RSF attribution as tentative unless direct movement links, matching vehicles, or reliable reporting corroborate.",
	damage: "Prefer “damage consistent with an air or drone strike” or “recent explosive damage of undetermined origin.” Do not attribute to SAF solely from damage patterns.",
	drone: "Avoid treating ordinary vehicles or communications gear as proof of drone activity without corroboration. Suspected jamming stays low–moderate confidence until identifiable equipment or reliable reporting.",
	chain: "Movement chain: import/arrival → staging → storage/logistics hub → RSF operational area. Incomplete until each hop is observed."
};
/** Klass → primary I&P families (morphology cue, not ownership). */
var KLASS_FAMILIES = {
	camp_buildup: ["site", "veh"],
	camp_grid: ["site"],
	vehicle_park: ["veh", "site"],
	cargo_yard: ["armory", "veh"],
	pol_storage: ["armory"],
	airfield_activity: ["air"],
	irregular_pad: ["site"],
	base_compound: ["site"],
	possible_damage: ["bda"],
	burn_scar: ["bda"],
	wreck_air: ["bda", "air"],
	wreck_bldg: ["bda"],
	maritime: ["veh"],
	earthwork: ["site", "armory"],
	corridor_track: ["libya", "veh"],
	crossing_cue: ["kurmuk", "libya"],
	thermal_cluster: ["drone"]
};
/**
* Stack I&P families present on a hit. An indicator fires only when ≥2 of its
* hunt tags match (or 1 match + klass/family hint). Region gates Kurmuk/Libya.
* Confidence may rise only with multiple signs. Auto flags still cap at 2.
*/
function scoreIpPatterns(input) {
	const region = (input.region ?? "").toLowerCase();
	const ethRegion = /ethiopia|blue nile|kurmuk|asosa|menge/.test(region);
	const libyaRegion = /libya|darfur|kufra|chad/.test(region);
	const klassFams = new Set(KLASS_FAMILIES[input.klass ?? ""] ?? []);
	for (const f of input.families ?? []) {
		if (f === "damage") klassFams.add("bda");
		if (f === "vehicles") klassFams.add("veh");
		if (f === "flight") klassFams.add("air");
		if (f === "thermal") klassFams.add("drone");
		if (f === "morphology") klassFams.add("site");
	}
	if (input.hasAirMeet) klassFams.add("air");
	const filtered = IP_INDICATORS.filter((ind) => {
		if (ind.family === "kurmuk" && !ethRegion) return false;
		if (ind.family === "libya" && !libyaRegion) return false;
		const overlap = ind.hunts.filter((h) => input.hunts.includes(h)).length;
		if (overlap >= 2) return true;
		if (overlap >= 1 && klassFams.has(ind.family)) return true;
		return false;
	});
	const fams = [...new Set(filtered.map((i) => i.family))];
	let suggested = 1;
	if (fams.length >= 2) suggested = 2;
	if (fams.length >= 3 && (input.hasWire || input.hasFirms || input.hasAirMeet)) suggested = 2;
	const caution = fams.includes("kurmuk") ? IP_LANGUAGE.kurmuk : fams.includes("bda") ? IP_LANGUAGE.damage : fams.includes("drone") ? IP_LANGUAGE.drone : fams.includes("armory") ? IP_LANGUAGE.containers : fams.includes("veh") || fams.includes("libya") || fams.includes("air") ? IP_LANGUAGE.chain : IP_LANGUAGE.ownership;
	return {
		indicators: filtered.slice(0, 6),
		families: fams,
		suggestedConfidence: suggested,
		caution
	};
}
/**
* Client-side loop adapted from hamzahelhafdaoui/osm-ai-helper
* (Mozilla.ai OSM-AI-helper: OSM ground truth → tiles → existing / new / missed).
* We do not load YOLO or SAM2. Morphology chips + OSM tags are the stand-in.
* Human review (confirm / reject / needs-imagery) is the active-learning step.
*/
var GT = /airfield|airstrip|aerodrome|strip|helipad|heliport|military|barrack|depot|yard|port|warehouse|fuel|tank|compound|base/i;
function isOsmGroundTruth(o) {
	return GT.test(`${o.kind} ${o.name}`);
}
function osmVerdictFor(lat, lon, catalog, osm, fromOsm) {
	const nearCat = nearest(lat, lon, catalog, 5);
	const nearOsm = nearest(lat, lon, osm.filter(isOsmGroundTruth), 5);
	if (fromOsm && !nearCat) return "new";
	if (!fromOsm && !nearOsm) return "missed";
	return "existing";
}
var TECHNIQUE_BY_ID = Object.fromEntries([
	{
		id: "chip",
		playbook: "Tiling / chipping large scenes (SpaceNet, eolearn, SR_Utils)",
		weRun: "Watch-boxes and site buffers are cut into WMS chips (HLS 30 m, 768 px) so change is scored locally, not over the whole theater.",
		limit: "Chip size is a compromise. Objects smaller than ~2–3 pixels (vehicles at 30 m) are below Nyquist — we do not count them."
	},
	{
		id: "qa",
		playbook: "Image quality / DOTA-C robustness, iquaflow",
		weRun: "Brightness, saturation, and alpha (no-data) gates. Degraded chips are marked, not promoted.",
		limit: "A quality gate is not a cloud mask product (s2cloudless / Fmask). Empty HLS granules look like cloud."
	},
	{
		id: "cloud",
		playbook: "Cloud detection & removal (FCI, s2cloudless-class methods)",
		weRun: "High-luma / low-chroma pixel fraction plus transparent HLS as no-data. Cloudy chips skip change scoring.",
		limit: "Thin cirrus and dust are missed. We never inpaint. Absence of a chip is not absence of activity."
	},
	{
		id: "coreg",
		playbook: "Image registration / co-registration before change detection",
		weRun: "Same bbox, same WMS CRS, two dates (scene vs compare). No rubber-sheeting.",
		limit: "Residual misregistration at chip edges can look like change. We require a margin above that noise."
	},
	{
		id: "cd",
		playbook: "Bitemporal change detection (Siamese / UNet-diff / DS_UNet / ChaBuD / ChangeFormer)",
		weRun: "Mean absolute RGB difference on a 96 px downsample, plus AUTO CHANGE SCAN on S2 L2A COGs. High Δ + not-cloudy → possible_change. ChangeFormer weights are lookbook-only.",
		limit: "Phenology, flood, harvest, and new metal roofs all light up. Change ≠ damage ≠ strike."
	},
	{
		id: "spectral",
		playbook: "NDVI / NBR / NDWI (awesome-spectral-indices) + Sentinel Hub custom-scripts",
		weRun: "In-map: RGB proxies (Excess Green, luma, redness). Find desk: EO Browser chips for NDVI / NDWI / SWIR-burn / urban / moisture deep-linked to the pin.",
		limit: "True NBR needs SWIR MSI bands — open EO Browser SWIR or the NBR custom-script. FIRMS is timing, never a burn-severity map."
	},
	{
		id: "obb",
		playbook: "Oriented object detection (DOTA, mmrotate, YOLOv5-OBB, SuperYOLO, DRBox)",
		weRun: "Resolution gate: at HLS 30 m we emit unresolved compact-object notes, not vehicle/aircraft boxes. High-res Esri is morphology only and not dated.",
		limit: "No OBB weights in this client. 30 m cannot separate technicals from 4x4s. Super-resolution is not applied."
	},
	{
		id: "buildings",
		playbook: "Building extraction (SpaceNet, YOLT2, Microsoft building damage, xView2 / xBD)",
		weRun: "OSM / OurAirports as weak labels for aerodromes, compounds, yards, ports. Catalog sites as the human-curated layer.",
		limit: "OSM is volunteered. A `military` or `aerodrome` tag is not occupancy and not a new base until an analyst confirms morphology."
	},
	{
		id: "damage",
		playbook: "xView2 / dual-HRNet / SKAI / Microsoft building-damage-assessment (no-damage → destroyed)",
		weRun: "Four observation bins: no_change, possible_change, thermal_cluster, possible_damage. Default confidence 1–2.",
		limit: "We never output destroyed / major-damage as a judgment. Optical darkening + FIRMS is still an observation."
	},
	{
		id: "sar",
		playbook: "SAR change, SSDD / xView3 ships, SpaceNet SAR buildings",
		weRun: "Not wired. Optical + FIRMS only. Cloud-covered Darfur stays a coverage gap.",
		limit: "No Sentinel-1 GRD in this sweep. Do not treat optical silence as a negative."
	},
	{
		id: "sits",
		playbook: "Satellite image time series / ConvLSTM / EarthPT / e-sensing sits",
		weRun: "Paired dates from the date strip (scene vs compare) plus 24 h FIRMS. Not a full SITS encoder (e-sensing/sits stays offline-ref).",
		limit: "Two dates are not a season. Agricultural fire windows are filed as negative evidence."
	},
	{
		id: "weak",
		playbook: "OSM-AI-helper (Mozilla.ai / hamzahelhafdaoui): OSM ground truth → tiles → existing / new / missed",
		weRun: "OSM military/aerodrome/warehouse tags are weak labels. Each chip is scored existing (OSM already maps it), new (OSM/morphology far from archive), or missed (catalog pin with no OSM). Confirm / reject / needs-imagery is the active-learning loop. No YOLO or SAM2 weights in this client.",
		limit: "A yellow 'new' box is an invitation to look, not a discovery of a secret facility. We do not train a targeting model."
	},
	{
		id: "fusion",
		playbook: "Multimodal fusion (optical + SAR + ancillary)",
		weRun: "Optical change × FIRMS × ADS-B (airframe category typical, never cargo) × news centroids × OSM. Two families required to promote a card.",
		limit: "News pins are named-place centroids. ADS-B silence ≠ no flight. FIRMS ≠ strike."
	},
	{
		id: "xai",
		playbook: "Explainable AI / UQ (XAI4EO, Lightning UQ Box)",
		weRun: "Every box carries the technique IDs that fired, a plain-language why, cloud class, and Δ score.",
		limit: "Explanation is the rule list, not a saliency map from a trained net."
	},
	{
		id: "foundational",
		playbook: "Prithvi, Clay, SpectralGPT, TerraTorch, DOFA, Tessera",
		weRun: "Not loaded. This workbench is classical proxies + public feeds so it runs without a GPU. ucam-eo/tessera and torchgeo stay Colab/offline.",
		limit: "A foundation-model pass would still be a candidate list for the same human review."
	},
	{
		id: "geolocate",
		playbook: "Photo geolocation assist (Aleph / geo-sleuth patterns)",
		weRun: "Find lookbook GEOLOCATE cues: skyline, OSM geometry, sun/shadow, road topology. Gazetteer + claim paste still need a human pin.",
		limit: "No agent runtime embedded. Text/signage cues are leads only — never doxing."
	}
].map((t) => [t.id, t]));
var DETECT_KLASS = {
	base_compound: {
		label: "Compound / base morphology",
		short: "PAD",
		color: "#7b93a6"
	},
	irregular_pad: {
		label: "Non-army pad (ETH/TCD review)",
		short: "IRREG",
		color: "#c4a35a"
	},
	cargo_yard: {
		label: "Yard / cargo in motion",
		short: "CARGO",
		color: "#b38862"
	},
	airfield_activity: {
		label: "Airfields & strips",
		short: "AIR",
		color: "#d8d2c6"
	},
	possible_damage: {
		label: "Possible change / damage",
		short: "BDA",
		color: "#c4894a"
	},
	thermal_cluster: {
		label: "Thermal cluster",
		short: "THRM",
		color: "#c4894a"
	},
	unresolved_objects: {
		label: "Unresolved compact objects",
		short: "OBJ",
		color: "#d4a017"
	},
	osm_gap: {
		label: "OSM feature not in archive",
		short: "OSM",
		color: "#7ec8b3"
	},
	vehicle_park: {
		label: "Vehicle-park morphology",
		short: "VEH",
		color: "#c9a27a"
	},
	earthwork: {
		label: "Earthwork / berm geometry",
		short: "BERM",
		color: "#8a9a6a"
	},
	pol_storage: {
		label: "Fuel / storage morphology",
		short: "POL",
		color: "#b07a4a"
	},
	camp_grid: {
		label: "Camp / tent-grid morphology",
		short: "CAMP",
		color: "#7ec8b3"
	},
	crossing_cue: {
		label: "Crossing / bridge cue",
		short: "XING",
		color: "#8aa4b8"
	},
	maritime: {
		label: "Port / ship cue",
		short: "SEA",
		color: "#6a8ea8"
	},
	corridor_track: {
		label: "Desert track / well",
		short: "TRACK",
		color: "#a09070"
	},
	reporting_cue: {
		label: "Reporting cue",
		short: "WIRE",
		color: "#9a8a78"
	},
	burn_scar: {
		label: "Burn / scorch cue",
		short: "BURN",
		color: "#c46a3a"
	},
	wreck_air: {
		label: "Airframe / hangar damage cue",
		short: "WRECK",
		color: "#b07050"
	},
	wreck_bldg: {
		label: "Building scrape cue",
		short: "RUBBLE",
		color: "#a08060"
	},
	camp_buildup: {
		label: "Camp / makeshift-base buildup",
		short: "CAMP+",
		color: "#c4a35a"
	}
};
var HLS = "HLS_S30_Nadir_BRDF_Adjusted_Reflectance";
var VIIRS = "VIIRS_NOAA20_CorrectedReflectance_TrueColor";
var CHIP = 96;
var PRIORITY = /uae|dhafra|minhad|assab|fasher|nyala|khartoum|port sudan|kufra|amdjarass|jebel ali|fujairah|wadi seidna|geneina|asosa|adre|menge|goz beida|bahir dar|abéché|abeche|omdurman|dongola|kassala/i;
var ETH = {
	west: 34.5,
	south: 8.6,
	east: 42.2,
	north: 14.8
};
var TCD = {
	west: 13.4,
	south: 11.4,
	east: 22.25,
	north: 18.5
};
var TCD_NE = {
	west: 21.5,
	south: 15.2,
	east: 24,
	north: 18.8
};
function inEth(lat, lon) {
	return lon >= ETH.west && lon <= ETH.east && lat >= ETH.south && lat <= ETH.north;
}
function inTcd(lat, lon) {
	const main = lon >= TCD.west && lon <= TCD.east && lat >= TCD.south && lat <= TCD.north;
	const ennedi = lon >= TCD_NE.west && lon <= TCD_NE.east && lat >= TCD_NE.south && lat <= TCD_NE.north;
	return main || ennedi;
}
function ethChadLabel(lat, lon) {
	if (inEth(lat, lon)) return "Ethiopia";
	if (inTcd(lat, lon)) return "Chad";
	return null;
}
function isEthChadSite(s) {
	if (/ethiopia|chad|benishangul|ouaddaï|ouaddai|wadi fira|ennedi|asosa|amhara|sila|tigray/i.test(`${s.admin1} ${s.admin2}`)) return true;
	return Boolean(ethChadLabel(s.lat, s.lon));
}
function isNonArmyCue(s) {
	if (!isEthChadSite(s)) return false;
	if (s.kind === "hospital" || s.kind === "farm" || s.kind === "market" || s.kind === "camp") return false;
	if (s.kind === "airfield") return false;
	return s.kind === "compound" || s.kind === "strip" || s.kind === "logistics";
}
function partyHunts(party, lat, lon) {
	const out = [];
	if (party === "saf") out.push("saf");
	if (party === "rsf") out.push("rsf");
	const city = nearest(lat, lon, CONTROL_CITIES, 55);
	if (city?.item.faction === "saf" && !out.includes("saf")) out.push("saf");
	if (city?.item.faction === "rsf" && !out.includes("rsf")) out.push("rsf");
	return out;
}
function lonLatToTile(lon, lat, z) {
	const n = 2 ** z;
	const x = Math.floor((lon + 180) / 360 * n);
	const latRad = lat * Math.PI / 180;
	return {
		z,
		x,
		y: Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n)
	};
}
function esriExportUrl(bbox, size = 256) {
	const { west, south, east, north } = bbox;
	return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${west},${south},${east},${north}&bboxSR=4326&imageSR=4326&size=${size},${size}&format=jpg&f=image`;
}
function esriTileUrl(lat, lon, z = 15) {
	const t = lonLatToTile(lon, lat, z);
	return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${t.z}/${t.y}/${t.x}`;
}
function s2TileUrl(lat, lon, z = 13) {
	const t = lonLatToTile(lon, lat, z);
	return `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/${t.z}/${t.y}/${t.x}.jpg`;
}
async function loadMorphChip(lat, lon, bbox) {
	const tile = await loadChip(esriTileUrl(lat, lon, 15), 4500);
	if (tile) return {
		im: tile,
		layer: "Esri tile"
	};
	const s2 = await loadChip(s2TileUrl(lat, lon, 13), 4e3);
	if (s2) return {
		im: s2,
		layer: "S2 mosaic"
	};
	const esri = await loadChip(esriExportUrl(bbox), 4e3);
	return {
		im: esri,
		layer: esri ? "Esri" : "none"
	};
}
async function loadDatedChip(date, bbox) {
	const hls = await loadChip(snapshotUrl(date, bbox, HLS, 256));
	if (hls) return {
		im: hls,
		layer: "HLS"
	};
	const viirs = await loadChip(snapshotUrl(date, bbox, VIIRS, 256));
	return {
		im: viirs,
		layer: viirs ? "VIIRS" : "none"
	};
}
function boxOf(lat, lon, pad = .045) {
	return padBbox(lat, lon, pad);
}
function explain(ids) {
	return ids.map((id) => TECHNIQUE_BY_ID[id]?.weRun).filter(Boolean).join(" ");
}
function loadChip(url, timeoutMs = 5e3) {
	return new Promise((resolve) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		const t = window.setTimeout(() => resolve(null), timeoutMs);
		img.onload = () => {
			window.clearTimeout(t);
			try {
				const c = document.createElement("canvas");
				c.width = CHIP;
				c.height = CHIP;
				const ctx = c.getContext("2d", { willReadFrequently: true });
				if (!ctx) {
					resolve(null);
					return;
				}
				ctx.drawImage(img, 0, 0, CHIP, CHIP);
				resolve(ctx.getImageData(0, 0, CHIP, CHIP));
			} catch {
				resolve(null);
			}
		};
		img.onerror = () => {
			window.clearTimeout(t);
			resolve(null);
		};
		img.src = url;
	});
}
function stats(im) {
	if (!im) return {
		n: 0,
		meanL: 0,
		exg: 0,
		red: 0,
		cloudFrac: 1,
		nodataFrac: 1,
		pixels: null,
		w: 0,
		h: 0
	};
	const px = im.data;
	let n = 0;
	let sumL = 0;
	let sumExg = 0;
	let sumRed = 0;
	let cloud = 0;
	let nodata = 0;
	for (let i = 0; i < px.length; i += 4) {
		if (px[i + 3] / 255 < .12) {
			nodata += 1;
			continue;
		}
		const r = px[i] / 255;
		const g = px[i + 1] / 255;
		const b = px[i + 2] / 255;
		const L = (r + g + b) / 3;
		const sat = Math.max(r, g, b) - Math.min(r, g, b);
		sumL += L;
		sumExg += 2 * g - r - b;
		sumRed += r - (g + b) / 2;
		if (L > .86 && sat < .08) cloud += 1;
		n += 1;
	}
	const denom = Math.max(n, 1);
	const total = im.width * im.height;
	return {
		n,
		meanL: sumL / denom,
		exg: sumExg / denom,
		red: sumRed / denom,
		cloudFrac: (cloud + nodata) / Math.max(total, 1),
		nodataFrac: nodata / Math.max(total, 1),
		pixels: px,
		w: im.width,
		h: im.height
	};
}
function cloudClass(s) {
	if (s.n < 80) return "unknown";
	if (s.cloudFrac > .55 || s.nodataFrac > .55) return "cloudy";
	if (s.cloudFrac > .28) return "mixed";
	return "clear";
}
/** Compact bright objects + rectilinear edges — desert pad / compound / yard cue. Not an ID. */
function morphScore(im) {
	if (!im) return {
		edge: 0,
		blobs: 0,
		hv: 0
	};
	const { width: w, height: h, data } = im;
	const L = new Float32Array(w * h);
	for (let i = 0, p = 0; i < data.length; i += 4, p++) L[p] = (data[i] + data[i + 1] + data[i + 2]) / 765;
	let mag = 0;
	let hv = 0;
	let all = 0;
	const strong = new Array(w * h).fill(false);
	for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
		const gx = -L[(y - 1) * w + (x - 1)] + L[(y - 1) * w + (x + 1)] + -2 * L[y * w + (x - 1)] + 2 * L[y * w + (x + 1)] + -L[(y + 1) * w + (x - 1)] + L[(y + 1) * w + (x + 1)];
		const gy = -L[(y - 1) * w + (x - 1)] - 2 * L[(y - 1) * w + x] - L[(y - 1) * w + (x + 1)] + L[(y + 1) * w + (x - 1)] + 2 * L[(y + 1) * w + x] + L[(y + 1) * w + (x + 1)];
		const m = Math.abs(gx) + Math.abs(gy);
		mag += m;
		if (m > .35) {
			all += 1;
			if (Math.abs(gx) > Math.abs(gy) * 1.6 || Math.abs(gy) > Math.abs(gx) * 1.6) hv += 1;
		}
		if (L[y * w + x] > .58) strong[y * w + x] = true;
	}
	let blobs = 0;
	const seen = new Uint8Array(w * h);
	for (let i = 0; i < strong.length; i++) {
		if (!strong[i] || seen[i]) continue;
		let size = 0;
		const stack = [i];
		seen[i] = 1;
		while (stack.length) {
			const cur = stack.pop();
			size += 1;
			const cx = cur % w;
			const cy = cur / w | 0;
			for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
				const nx = cx + dx;
				const ny = cy + dy;
				if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
				const ni = ny * w + nx;
				if (seen[ni] || !strong[ni]) continue;
				seen[ni] = 1;
				stack.push(ni);
			}
		}
		if (size >= 4 && size <= 90) blobs += 1;
	}
	const n = Math.max((w - 2) * (h - 2), 1);
	return {
		edge: mag / n,
		blobs,
		hv: all ? hv / all : 0
	};
}
function mad(a, b) {
	if (!a.pixels || !b.pixels || a.w !== b.w) return 0;
	const pa = a.pixels;
	const pb = b.pixels;
	let sum = 0;
	let n = 0;
	for (let i = 0; i < pa.length; i += 4) {
		if (pa[i + 3] < 30 || pb[i + 3] < 30) continue;
		sum += (Math.abs(pa[i] - pb[i]) + Math.abs(pa[i + 1] - pb[i + 1]) + Math.abs(pa[i + 2] - pb[i + 2])) / 765;
		n += 1;
	}
	return n ? sum / n : 0;
}
function firmsIn(firms, b) {
	return firms.filter((f) => inBbox(f.lat, f.lon, b) && f.klass !== "agricultural");
}
function fuseDetect(args) {
	const { boxes, firms, flights, osm, news, date, compareDate } = args;
	const vessels = args.vessels ?? [];
	const gdelt = args.gdelt ?? [];
	const hits = [];
	const seen = /* @__PURE__ */ new Set();
	let morphQueued = 0;
	const push = (h) => {
		if (seen.has(h.id)) return;
		seen.add(h.id);
		const { party, hunts: given, ...rest } = h;
		const hunts = [.../* @__PURE__ */ new Set([
			...given?.length ? given : huntsFromKlass(rest.klass),
			...partyHunts(party ?? "unknown", rest.lat, rest.lon),
			...corridorTags(rest.lat, rest.lon)
		])];
		const region = deskRegionLabel(rest.lat, rest.lon);
		const ip = scoreIpPatterns({
			hunts,
			klass: rest.klass,
			families: rest.families,
			hasWire: hunts.includes("wire") || rest.families.includes("reporting"),
			hasFirms: hunts.includes("thrm") || rest.families.includes("thermal"),
			hasAirMeet: hunts.includes("air") && (hunts.includes("cargo") || hunts.includes("chain")),
			region
		});
		const confidence = Math.min(rest.confidence, ip.suggestedConfidence, 2);
		hits.push({
			...rest,
			hunts,
			confidence,
			ipFamilies: ip.families,
			ipCaution: ip.caution,
			body: rest.body.includes("Indicators-and-patterns") ? rest.body : `${rest.body} ${IP_LANGUAGE.ownership.split(".")[0]}.`
		});
	};
	const HUNT_KINDS = /* @__PURE__ */ new Set([
		"airfield",
		"strip",
		"compound",
		"logistics",
		"port",
		"camp",
		"crossing",
		"well"
	]);
	const CIVIL_BDA = /* @__PURE__ */ new Set([
		"hospital",
		"market",
		"farm"
	]);
	for (const site of SITES) {
		const huntSite = HUNT_KINDS.has(site.kind) || isNonArmyCue(site);
		const bdaSite = CIVIL_BDA.has(site.kind) || site.status === "damaged";
		if (!huntSite && !bdaSite) continue;
		const near = nearest(site.lat, site.lon, firms, site.kind === "airfield" ? 8 : 5);
		const combatFirms = firms.filter((f) => Math.abs(f.lat - site.lat) < .08 && Math.abs(f.lon - site.lon) < .08 && (f.klass === "urban_structure" || f.klass === "possible_explosive" || f.klass === "industrial"));
		const cargoFlights = flights.filter((f) => f.category === "cargo" && f.nearestAirfield && (f.nearestAirfield.toLowerCase().includes(site.name.split(" ")[0].toLowerCase()) || Math.abs((f.lat ?? 0) - site.lat) < .35));
		const newsHit = news.find((n) => Math.abs(n.lat - site.lat) < .25 && Math.abs(n.lon - site.lon) < .25);
		if (site.status === "damaged") {
			const bbox = boxOf(site.lat, site.lon, .05);
			push({
				id: `det-dmg-${site.id}`,
				klass: "possible_damage",
				title: `${site.name} · archive damage flag`,
				body: "Catalog status is damaged. Treat as a lead for the dated HLS pair — not battle-damage confirmation.",
				lat: site.lat,
				lon: site.lon,
				...bbox,
				confidence: 2,
				families: ["damage", "morphology"],
				techniques: [
					"damage",
					"buildings",
					"xai"
				],
				explain: explain(["damage", "buildings"]),
				hunts: site.kind === "hospital" || site.kind === "market" ? ["bda", "wire"] : ["bda"],
				party: site.party,
				siteId: site.id,
				cloud: "unknown",
				date,
				compareDate
			});
		}
		if (combatFirms.length >= 2 || near && (near.item.frp ?? 0) >= 12 && near.item.klass !== "agricultural") {
			const bbox = boxOf(site.lat, site.lon, .06);
			const families = ["thermal"];
			if (newsHit) families.push("reporting");
			push({
				id: `det-th-${site.id}`,
				klass: combatFirms.length >= 2 && site.kind !== "farm" ? "possible_damage" : "thermal_cluster",
				title: `${site.name} · ${combatFirms.length || 1} FIRMS point${(combatFirms.length || 1) > 1 ? "s" : ""}`,
				body: `Thermal cluster within ${Math.round((near?.km ?? 4) * 10) / 10} km of a ${site.kind}. FIRMS is not a strike feed. Klass ${near?.item.klass ?? "unknown"}.`,
				lat: site.lat,
				lon: site.lon,
				...bbox,
				confidence: families.length > 1 ? 2 : 1,
				families,
				techniques: [
					"fusion",
					"spectral",
					"damage",
					"xai"
				],
				explain: explain(["fusion", "spectral"]),
				siteId: site.id,
				cloud: "unknown",
				date,
				compareDate
			});
		}
		if (cargoFlights.length > 0 && (site.kind === "airfield" || site.kind === "port" || site.kind === "logistics" || site.kind === "strip")) {
			const bbox = boxOf(site.lat, site.lon, .07);
			push({
				id: `det-air-${site.id}`,
				klass: site.kind === "port" ? "maritime" : site.kind === "logistics" ? "cargo_yard" : "airfield_activity",
				title: `${site.name} · cargo-typical ADS-B`,
				body: `${cargoFlights.length} cargo-typical airframe${cargoFlights.length > 1 ? "s" : ""} near this ${site.kind}. Category is typical for the type code — not a cargo claim.`,
				lat: site.lat,
				lon: site.lon,
				...bbox,
				confidence: 2,
				families: ["flight", site.kind === "logistics" || site.kind === "port" ? "vehicles" : "flight"],
				techniques: [
					"fusion",
					"obb",
					"xai"
				],
				explain: explain(["fusion", "obb"]),
				hunts: site.kind === "port" ? [
					"cargo",
					"air",
					"sea"
				] : ["cargo", "air"],
				siteId: site.id,
				cloud: "unknown",
				date,
				compareDate
			});
		}
		const alwaysMorph = isNonArmyCue(site) || site.kind === "crossing" || site.kind === "well" || site.kind === "camp" || isForeignLinked(site);
		if (alwaysMorph || morphQueued < 40 && ([
			"compound",
			"strip",
			"logistics",
			"port"
		].includes(site.kind) || site.kind === "airfield" && (site.status === "damaged" || PRIORITY.test(`${site.name} ${site.admin1} ${site.admin2} ${site.notes}`)))) {
			if (!alwaysMorph) morphQueued += 1;
			const region = ethChadLabel(site.lat, site.lon);
			const irregular = isNonArmyCue(site);
			const fx = isForeignLinked(site);
			const klass = irregular ? "irregular_pad" : site.kind === "port" ? "maritime" : site.kind === "logistics" ? "cargo_yard" : site.kind === "airfield" || site.kind === "strip" ? "airfield_activity" : site.kind === "camp" ? "camp_grid" : site.kind === "crossing" ? "crossing_cue" : site.kind === "well" ? "corridor_track" : "base_compound";
			const hunts = huntsFromKlass(klass);
			if (fx) hunts.push("fx");
			if (irregular) hunts.push("irreg");
			if (site.kind === "well" || /kufra|libya|darfur/i.test(`${site.name} ${site.notes}`)) hunts.push("chain");
			const bbox = boxOf(site.lat, site.lon, site.kind === "airfield" ? .08 : .045);
			const verdict = osmVerdictFor(site.lat, site.lon, SITES, osm, false);
			push({
				id: `det-morph-${site.id}`,
				klass,
				title: irregular ? `${region ?? site.admin2} · non-army pad cue · ${site.name}` : fx ? `FX · ${site.name}` : `${site.name} · ${DETECT_KLASS[klass].short} chip`,
				body: irregular ? `Not a national-army identification (${region ?? "ETH/TCD"}). Chip looks for pads, tents, yards, compact objects on the public pin. Humanitarian and commercial use remain the baseline until a movement chain is shown.` : fx ? "Public foreign-linked node. Pin is the published facility — not a cargo or occupancy claim. Chip looks for yards, aprons, pads." : `GEOINT chip (${DETECT_KLASS[klass].label}). OSM-AI ${verdict}: ${verdict === "missed" ? "no OSM military/aerodrome nearby." : verdict === "existing" ? "OSM already maps a feature here." : "not in archive."} Pads, yards, berms, compact objects — not a base or weapons identification.`,
				lat: site.lat,
				lon: site.lon,
				...bbox,
				confidence: irregular || fx ? 2 : 1,
				families: irregular || fx ? ["morphology", "corridor"] : ["morphology"],
				techniques: [
					"chip",
					"buildings",
					"obb",
					"xai",
					"weak"
				],
				explain: explain(["chip", "buildings"]),
				hunts,
				party: site.party,
				siteId: site.id,
				cloud: "unknown",
				date,
				compareDate
			});
		}
	}
	const gapKinds = /* @__PURE__ */ new Set([
		"airfield",
		"base",
		"compound",
		"yard",
		"port",
		"airstrip",
		"strip",
		"helipad",
		"heliport",
		"military",
		"barrack",
		"depot",
		"fuel",
		"tank",
		"bunker",
		"checkpoint"
	]);
	let gaps = 0;
	for (const o of osm) {
		const blob = `${o.kind} ${o.name}`;
		if (!gapKinds.has(o.kind) && !/airfield|airstrip|helipad|heliport|military|barrack|depot|yard|fuel|bunker|checkpoint|tank farm/i.test(blob)) continue;
		if (nearest(o.lat, o.lon, SITES, 5)) continue;
		if (gaps >= 28) break;
		gaps += 1;
		const klass = /port|yard/i.test(blob) ? "maritime" : /fuel|tank|depot|pol/i.test(blob) ? "pol_storage" : /heliport|helipad|airfield|airstrip|strip/i.test(blob) ? "airfield_activity" : /checkpoint|border/i.test(blob) ? "crossing_cue" : "osm_gap";
		const bbox = boxOf(o.lat, o.lon, .04);
		push({
			id: `det-osm-${o.id}`,
			klass,
			title: `${o.name} · OSM ${o.kind} not in archive`,
			body: "Volunteered OSM / OurAirports feature more than 5 km from a catalog pin. Weak label — not a newly found base. Confirm morphology on high-res, then add a report.",
			lat: o.lat,
			lon: o.lon,
			...bbox,
			confidence: 1,
			families: ["morphology"],
			techniques: [
				"weak",
				"buildings",
				"xai"
			],
			explain: explain(["weak", "buildings"]),
			hunts: [...huntsFromKlass(klass), "osm"],
			cloud: "unknown",
			date,
			compareDate
		});
	}
	for (const box of boxes.filter((b) => b.priority === "primary").slice(0, 8)) {
		const hot = firmsIn(firms, box);
		if (hot.length < 3) continue;
		push({
			id: `det-box-${box.id}`,
			klass: "thermal_cluster",
			title: `${box.name} · ${hot.length} non-ag FIRMS`,
			body: "Watch-box thermal density. Agricultural fires are excluded. Still not a strike map — optical follow-up required.",
			lat: (box.south + box.north) / 2,
			lon: (box.west + box.east) / 2,
			west: box.west,
			south: box.south,
			east: box.east,
			north: box.north,
			confidence: 1,
			families: ["thermal"],
			techniques: [
				"chip",
				"fusion",
				"sits",
				"xai"
			],
			explain: explain(["chip", "fusion"]),
			boxId: box.id,
			cloud: "unknown",
			date,
			compareDate
		});
	}
	const listedAir = SITES.filter((s) => s.kind === "airfield" || s.kind === "strip" || s.kind === "port");
	let remote = 0;
	for (const f of flights) {
		if (f.category !== "cargo" && f.category !== "tanker") continue;
		if (nearest(f.lat, f.lon, listedAir, 28)) continue;
		if (remote >= 8) break;
		remote += 1;
		const bbox = boxOf(f.lat, f.lon, .08);
		push({
			id: `det-remote-${f.hex || f.id}`,
			klass: "airfield_activity",
			title: `${f.operator !== "unknown" ? f.operator : f.hex} · cargo-typical over unlisted terrain`,
			body: `${f.typeCode} ${f.category}-typical, ${Math.round(f.altFt ?? 0)} ft. No catalog airfield/strip within 28 km. Possible unlisted strip, overflight, or ADS-B bounce — not a makeshift-base identification, not a weapons claim.`,
			lat: f.lat,
			lon: f.lon,
			...bbox,
			confidence: 1,
			families: ["flight", "morphology"],
			techniques: [
				"fusion",
				"obb",
				"chip",
				"xai"
			],
			explain: explain(["fusion", "obb"]),
			cloud: "unknown",
			date,
			compareDate
		});
	}
	for (const r of SEED_REPORTS) {
		const klass = r.category === "strike-damage" ? "possible_damage" : r.category === "vehicle-buildup" ? "vehicle_park" : r.category === "air-activity" ? "airfield_activity" : r.category === "displacement" ? "camp_grid" : r.category === "control-change" ? "reporting_cue" : isEthChadSite({
			admin1: r.country,
			admin2: r.place,
			lat: r.lat,
			lon: r.lon
		}) ? "irregular_pad" : "reporting_cue";
		const region = deskRegionLabel(r.lat, r.lon) ?? ethChadLabel(r.lat, r.lon);
		const hunts = [
			"wire",
			...huntsFromKlass(klass),
			...corridorTags(r.lat, r.lon)
		];
		if (region === "Ethiopia" || region === "Chad") hunts.push("irreg");
		if (r.category === "strike-damage") hunts.push("bda");
		const bbox = boxOf(r.lat, r.lon, .05);
		push({
			id: `det-rep-${r.id}`,
			klass,
			title: region ? `${region} · ${r.category} · ${r.place}` : `${r.place} · published ${r.category}`,
			body: `${r.summary} Open report (${r.sourceLabel}, ${r.date}). Observation for review — not a national-army or weapons identification.`,
			lat: r.lat,
			lon: r.lon,
			...bbox,
			confidence: Math.min(r.confidence, 2),
			families: r.category === "strike-damage" ? ["damage", "reporting"] : r.category === "vehicle-buildup" ? ["vehicles", "reporting"] : ["reporting"],
			techniques: [
				"fusion",
				"xai",
				r.category === "strike-damage" ? "damage" : "obb"
			],
			explain: explain(["fusion", "xai"]),
			hunts: [...new Set(hunts)],
			party: r.party,
			cloud: "unknown",
			date,
			compareDate
		});
	}
	for (const w of rsfWatchPins()) {
		const nearFirms = firms.filter((f) => Math.abs(f.lat - w.lat) < .1 && Math.abs(f.lon - w.lon) < .1 && f.klass !== "agricultural");
		const klass = w.why === "published-camp" ? "camp_buildup" : w.why === "sam-reporting" || w.why === "airfield" ? "airfield_activity" : w.why === "border-node" ? "crossing_cue" : w.why === "control-reporting" ? "reporting_cue" : "irregular_pad";
		const hunts = [
			"rsf",
			"wire",
			...huntsFromKlass(klass),
			...corridorTags(w.lat, w.lon)
		];
		if (w.why === "rear-logistics" || w.why === "published-camp") hunts.push("chain", "camp");
		if (nearFirms.length >= 1) hunts.push("thrm", "bda");
		deskRegionLabel(w.lat, w.lon);
		const bbox = boxOf(w.lat, w.lon, .06);
		push({
			id: `det-rsf-${w.id}`,
			klass: nearFirms.length >= 2 ? "possible_damage" : klass,
			title: `RSF watch · ${w.name}`,
			body: `${w.note} Seeded from public reporting (${w.sourceLabel}). Auto desk will chip this pin every cycle. Not occupancy. Not a weapons ID.${nearFirms.length ? ` ${nearFirms.length} non-ag FIRMS nearby — optical follow-up.` : ""}`,
			lat: w.lat,
			lon: w.lon,
			...bbox,
			confidence: 2,
			families: nearFirms.length ? [
				"reporting",
				"thermal",
				"morphology"
			] : ["reporting", "morphology"],
			techniques: [
				"fusion",
				"chip",
				"xai",
				"weak"
			],
			explain: explain(["fusion", "chip"]),
			hunts: [...new Set(hunts)],
			party: "rsf",
			siteId: w.siteId,
			cloud: "unknown",
			date,
			compareDate
		});
		if (w.watch === "primary") for (const [dLat, dLon, suffix] of [
			[
				.07,
				0,
				"N"
			],
			[
				-.07,
				0,
				"S"
			],
			[
				0,
				.07,
				"E"
			],
			[
				0,
				-.07,
				"W"
			]
		]) {
			const lat = w.lat + dLat;
			const lon = w.lon + dLon;
			push({
				id: `det-rsf-ring-${w.id}-${suffix}`,
				klass: "camp_buildup",
				title: `Build-up ring · ${w.name} · ${suffix}`,
				body: `I&P look-around from published RSF-watch pin (${w.place}). Staging/tent/yard morphology near the reported node — not a claim that RSF holds this cell. Indicators-and-patterns only.`,
				lat,
				lon,
				...boxOf(lat, lon, .045),
				confidence: 1,
				families: ["morphology", "corridor"],
				techniques: [
					"chip",
					"obb",
					"xai"
				],
				explain: explain(["chip", "obb"]),
				hunts: [.../* @__PURE__ */ new Set([
					"rsf",
					"camp",
					"pad",
					"veh",
					...corridorTags(lat, lon)
				])],
				cloud: "unknown",
				date,
				compareDate
			});
		}
	}
	let corridorCargo = 0;
	for (const f of flights) {
		if (f.category !== "cargo" && f.category !== "tanker") continue;
		const region = ethChadLabel(f.lat, f.lon);
		if (!region) continue;
		if (corridorCargo >= 10) break;
		corridorCargo += 1;
		const nearSite = nearest(f.lat, f.lon, SITES, 40);
		const bbox = boxOf(f.lat, f.lon, .07);
		push({
			id: `det-ethchad-air-${f.hex || f.id}`,
			klass: "cargo_yard",
			title: `${region} · cargo-typical in motion · ${f.typeCode}`,
			body: `${f.operator !== "unknown" ? f.operator : f.hex} ${f.category}-typical near ${nearSite ? nearSite.item.name : "no catalog pin"}. ${f.origin} → ${f.dest}. Airframe category is not payload. Not a national-army flight ID.`,
			lat: f.lat,
			lon: f.lon,
			...bbox,
			confidence: 2,
			families: ["flight", "corridor"],
			techniques: [
				"fusion",
				"obb",
				"xai"
			],
			explain: explain(["fusion", "obb"]),
			siteId: nearSite?.item.id,
			cloud: "unknown",
			date,
			compareDate
		});
	}
	for (const box of boxes.filter((b) => /ethiopia|chad/i.test(`${b.region} ${b.name} ${b.notes}`))) {
		const hot = firmsIn(firms, box);
		if (hot.length < 2) continue;
		push({
			id: `det-ethchad-th-${box.id}`,
			klass: "thermal_cluster",
			title: `${box.region} · ${hot.length} non-ag FIRMS · ${box.name}`,
			body: "Thermal density on the Ethiopia / Chad approach. Agricultural fires excluded. Not a strike map and not a national-army ID — optical follow-up required.",
			lat: (box.south + box.north) / 2,
			lon: (box.west + box.east) / 2,
			west: box.west,
			south: box.south,
			east: box.east,
			north: box.north,
			confidence: 1,
			families: ["thermal", "corridor"],
			techniques: [
				"chip",
				"fusion",
				"sits",
				"xai"
			],
			explain: explain(["chip", "fusion"]),
			boxId: box.id,
			cloud: "unknown",
			date,
			compareDate
		});
	}
	const ports = SITES.filter((s) => s.kind === "port");
	let sea = 0;
	for (const v of vessels) {
		if (v.kind === "lane") continue;
		if (sea >= 14) break;
		const near = nearest(v.lat, v.lon, ports, 80);
		sea += 1;
		const bbox = boxOf(v.lat, v.lon, .12);
		push({
			id: `det-sea-${v.id}`,
			klass: "maritime",
			title: `${v.name} · ${v.kind === "ais" ? "AIS-typical" : "port node"} · ${v.flag}`,
			body: `SOG ${v.sog} · ${v.destination || "dest unknown"}. ${near ? `Near ${near.item.name} (${Math.round(near.km)} km).` : "No catalog port within 80 km."} Public track, not a cargo claim.`,
			lat: v.lat,
			lon: v.lon,
			...bbox,
			confidence: 2,
			families: ["corridor"],
			techniques: ["fusion", "xai"],
			explain: explain(["fusion"]),
			hunts: ["sea", "cargo"],
			siteId: near?.item.id,
			cloud: "unknown",
			date,
			compareDate
		});
	}
	let wireN = 0;
	for (const n of news) {
		const hunts = matchHunts(`${n.name} ${n.articles.map((a) => a.title).join(" ")}`);
		if (!hunts.length) continue;
		if (wireN >= 14) break;
		wireN += 1;
		const bbox = boxOf(n.lat, n.lon, .08);
		push({
			id: `det-wire-${n.id}`,
			klass: "reporting_cue",
			title: `${n.name} · ${hunts.map((h) => h.toUpperCase()).join("/")} wire`,
			body: `${n.count} geocoded headline${n.count > 1 ? "s" : ""} at this named place. Keyword cue only — headline pins are centroids, not incident coordinates.`,
			lat: n.lat,
			lon: n.lon,
			...bbox,
			confidence: 1,
			families: ["reporting"],
			techniques: ["fusion", "xai"],
			explain: explain(["fusion"]),
			hunts: ["wire", ...hunts],
			cloud: "unknown",
			date,
			compareDate
		});
	}
	let gd = 0;
	for (const g of gdelt) {
		const hunts = matchHunts(`${g.name} ${g.subtype} ${g.notes} ${g.actor}`);
		if (!hunts.length) continue;
		if (gd >= 10) break;
		gd += 1;
		const bbox = boxOf(g.lat, g.lon, .07);
		push({
			id: `det-gdelt-${g.id}`,
			klass: hunts.includes("bda") ? "possible_damage" : "reporting_cue",
			title: `GDELT · ${g.name}`,
			body: `${g.subtype} · ${g.actor}. ${g.notes} Machine-coded event, not a verified incident.`,
			lat: g.lat,
			lon: g.lon,
			...bbox,
			confidence: 1,
			families: ["reporting"],
			techniques: ["fusion", "xai"],
			explain: explain(["fusion"]),
			hunts: ["wire", ...hunts],
			cloud: "unknown",
			date,
			compareDate
		});
	}
	let night = 0;
	const nightFirms = firms.filter((f) => f.daynight === "N" && f.klass !== "agricultural");
	for (const f of nightFirms) {
		if (night >= 8) break;
		if (f.frp < 8) continue;
		night += 1;
		const bbox = boxOf(f.lat, f.lon, .06);
		push({
			id: `det-night-${f.id}`,
			klass: "thermal_cluster",
			title: `Night FIRMS · FRP ${f.frp.toFixed(0)}`,
			body: "Night-time thermal anomaly. Could be industry, gas flare, burn, or sensor noise. Not a strike. Optical follow-up required.",
			lat: f.lat,
			lon: f.lon,
			...bbox,
			confidence: 1,
			families: ["thermal"],
			techniques: [
				"fusion",
				"spectral",
				"xai"
			],
			explain: explain(["fusion", "spectral"]),
			hunts: ["thrm"],
			cloud: "unknown",
			date,
			compareDate
		});
	}
	let mil = 0;
	for (const f of flights) {
		if (!f.military && f.category !== "tanker") continue;
		if (mil >= 8) break;
		mil += 1;
		const near = nearest(f.lat, f.lon, SITES, 40);
		const bbox = boxOf(f.lat, f.lon, .07);
		push({
			id: `det-mil-${f.hex || f.id}`,
			klass: f.category === "tanker" ? "pol_storage" : "airfield_activity",
			title: `${f.military ? "State/military-typical" : "Tanker-typical"} · ${f.typeCode}`,
			body: `${f.operator !== "unknown" ? f.operator : f.hex} ${f.origin} → ${f.dest}. ${near ? `Near ${near.item.name}.` : "No catalog pin within 40 km."} Type code is not a mission or payload.`,
			lat: f.lat,
			lon: f.lon,
			...bbox,
			confidence: 2,
			families: ["flight"],
			techniques: [
				"fusion",
				"obb",
				"xai"
			],
			explain: explain(["fusion", "obb"]),
			hunts: f.category === "tanker" ? ["pol", "air"] : ["air", "fx"],
			siteId: near?.item.id,
			cloud: "unknown",
			date,
			compareDate
		});
	}
	return hits;
}
async function scoreChip(hit, date, compareDate) {
	const bbox = {
		west: hit.west,
		south: hit.south,
		east: hit.east,
		north: hit.north
	};
	const morph = await loadMorphChip(hit.lat, hit.lon, bbox);
	const after = await loadDatedChip(date, bbox);
	const before = await loadDatedChip(compareDate, bbox);
	const sm = stats(morph.im);
	const sa = stats(after.im);
	const sb = stats(before.im);
	const shape = morphScore(morph.im ?? after.im);
	const cloud = after.im ? cloudClass(sa) : morph.im ? "clear" : "unknown";
	const delta = mad(sb, sa);
	const techniques = [...hit.techniques];
	for (const id of [
		"chip",
		"qa",
		"cloud",
		"coreg",
		"cd",
		"spectral",
		"buildings",
		"obb"
	]) if (!techniques.includes(id)) techniques.push(id);
	let klass = hit.klass;
	let confidence = hit.confidence;
	let families = [...hit.families];
	let hunts = [...hit.hunts];
	const bits = [];
	if (morph.layer !== "none") bits.push(`Morphology chip ${morph.layer}.`);
	if (after.layer !== "none") bits.push(`Dated ${after.layer}.`);
	if (shape.hv >= .55 && shape.edge >= .09 && sm.exg < .07) {
		bits.push(`Linear HV ${shape.hv.toFixed(2)} · edge ${shape.edge.toFixed(2)} — possible berm/earthwork geometry, not a fighting-position ID.`);
		if (klass !== "possible_damage" && klass !== "irregular_pad") klass = "earthwork";
		if (!hunts.includes("berm")) hunts.push("berm");
		if (confidence < 2) confidence = 2;
	}
	if (shape.blobs >= 8 && sm.exg < .08) {
		bits.push(`${shape.blobs} compact bright objects — vehicle-park / apron morphology. Type unresolvable at this grain.`);
		if (klass === "base_compound" || klass === "osm_gap" || klass === "unresolved_objects") klass = "vehicle_park";
		if (!hunts.includes("veh")) hunts.push("veh");
		if (!families.includes("vehicles")) families.push("vehicles");
	}
	if (shape.blobs >= 3 && shape.edge >= .07 && sm.exg < .08) {
		bits.push(`${shape.blobs} compact bright objects · edge ${shape.edge.toFixed(2)} · HV ${shape.hv.toFixed(2)}. Possible pad/yard/compound morphology.`);
		if (!families.includes("morphology")) families.push("morphology");
		if (shape.blobs >= 6 && shape.hv >= .5) {
			if (klass === "airfield_activity" || klass === "osm_gap") klass = hit.klass === "irregular_pad" ? "irregular_pad" : "base_compound";
			if (klass === "unresolved_objects") klass = ethChadLabel(hit.lat, hit.lon) ? "irregular_pad" : "base_compound";
			if (confidence < 2) confidence = 2;
		} else if (shape.blobs >= 4 && sm.exg < .06 && shape.edge >= .08) {
			bits.push("Bright compact objects on low-vegetation ground — possible pad / staging morphology. Not a weapons or smuggling claim.");
			if (klass === "osm_gap" || klass === "unresolved_objects") klass = ethChadLabel(hit.lat, hit.lon) ? "irregular_pad" : "base_compound";
			if (!families.includes("vehicles")) families.push("vehicles");
		}
	} else if (morph.im) bits.push(`Low compact-object count (${shape.blobs}). No pad/yard cue this chip.`);
	if (cloud === "cloudy") bits.push(`Dated chip cloudy/no-data (${Math.round(sa.cloudFrac * 100)}%). Change not scored.`);
	else if (after.layer === "none") bits.push("Dated HLS/VIIRS unreadable this cycle. Morphology from mosaic only.");
	else {
		bits.push(`Cloud ${cloud}. Δ ${delta.toFixed(3)} (RGB MAD).`);
		if (delta >= .11 && !families.includes("morphology")) families.push("morphology");
		if (delta >= .14 && sa.red - sb.red > .04 && sa.exg < sb.exg) {
			klass = "possible_damage";
			if (confidence < 2) confidence = 2;
			if (!families.includes("damage")) families.push("damage");
			bits.push("Redness up, Excess-Green down — possible scrape/scorch. Not a damage class from xView2.");
		} else if (delta >= .12) bits.push("Bitemporal difference above noise. Phenology and roofs also trigger this.");
	}
	bits.push("Observation only — not a base ID, not a weapons or smuggling claim.");
	hunts = [.../* @__PURE__ */ new Set([...hunts, ...huntsFromKlass(klass)])];
	return {
		...hit,
		klass,
		confidence,
		families,
		hunts,
		techniques,
		cloud,
		change: cloud === "cloudy" || cloud === "unknown" || after.layer === "none" ? void 0 : Math.round(delta * 1e3) / 1e3,
		explain: `${hit.explain} ${bits.join(" ")}`.trim(),
		body: `${hit.body} ${bits.join(" ")}`.trim()
	};
}
function pool(items, n, fn) {
	const out = [];
	let i = 0;
	const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
		while (i < items.length) {
			const cur = items[i++];
			if (cur === void 0) break;
			out.push(await fn(cur));
		}
	});
	return Promise.all(workers).then(() => out);
}
function cellKey(lat, lon) {
	return `${lat.toFixed(3)}:${lon.toFixed(3)}`;
}
function classifyScan(shape, sm, delta, cloud, mode) {
	if (cloud === "cloudy") return null;
	if (sm.n < 80) return null;
	if (sm.exg > .11) return null;
	const weights = useAppStore.getState().modelWeights ?? DEFAULT_WEIGHTS;
	const pred = predictChip(featuresFromShape(shape, sm, delta), weights);
	if (pred.klass !== "none" && pred.score > .12) {
		if (modelToKlass(pred.klass) === "burn_scar" || pred.klass === "burn") return {
			klass: "burn_scar",
			confidence: 2,
			why: `Chip model (AfriMEOSINT priors + your reviews): burn/scorch cue. Δ ${delta.toFixed(3)} red ${sm.red.toFixed(3)}. Optical scrape candidate — not a strike call.`
		};
		if (pred.klass === "wreck_air") return {
			klass: "wreck_air",
			confidence: 2,
			why: `Chip model: airframe/hangar scrape cue. Confirm on Google/Esri. Not a destroyed-aircraft ID.`
		};
		if (pred.klass === "wreck_bldg") return {
			klass: "wreck_bldg",
			confidence: 2,
			why: `Chip model: building scrape/roof-loss cue. Roofs and phenology also trigger this.`
		};
		if (pred.klass === "camp" && (mode === "desert" || mode === "bda") && shape.blobs >= 3) return {
			klass: "camp_buildup",
			confidence: 2,
			why: `Chip model: camp/staging morphology (${shape.blobs} compact objects, low veg). Makeshift-pad candidate for human review — not an RSF/SAF ID.`
		};
		if (pred.klass === "veh" && shape.blobs >= 4) return {
			klass: "vehicle_park",
			confidence: 2,
			why: `Chip model: vehicle-park / compact dark blobs. Type unresolvable at this grain.`
		};
		if (pred.klass === "berm") return {
			klass: "earthwork",
			confidence: 2,
			why: `Chip model: HV-linear berm / earthwork cue. Morphology only.`
		};
		if (pred.klass === "cargo") return {
			klass: "cargo_yard",
			confidence: 2,
			why: `Chip model: yard / cargo-typical apron clutter. Not a cargo-contents claim.`
		};
	}
	if (mode === "bda") {
		if (delta >= .12 && sm.red > .015) return {
			klass: "burn_scar",
			confidence: 2,
			why: `BDA desk: dated Δ ${delta.toFixed(3)} + red scar. Scorch/scrape candidate — also phenology. Not a strike attribution.`
		};
		if (delta >= .14 && shape.hv >= .45) return {
			klass: "wreck_bldg",
			confidence: 2,
			why: `BDA desk: scrape geometry with dated change. Building-damage candidate for review.`
		};
		if (shape.blobs >= 3 && shape.edge >= .08 && delta >= .1) return {
			klass: "wreck_air",
			confidence: 1,
			why: `BDA desk: compact objects + edge change near air/hangar theaters. Hangar-scrape candidate — confirm on high-res.`
		};
	}
	if (mode === "urban" || mode === "bda") {
		if (delta >= .14 && sm.red > .02) return {
			klass: "burn_scar",
			confidence: 2,
			why: `Urban chip Δ ${delta.toFixed(3)} with redness up — burn/scrape cue, also phenology/roofs.`
		};
		if (delta >= .16 && shape.hv >= .5) return {
			klass: "wreck_bldg",
			confidence: 2,
			why: `Urban scrape geometry with dated change. Building-damage candidate for review.`
		};
		if (shape.blobs >= 8 && shape.hv >= .48 && sm.exg < .08) return {
			klass: "cargo_yard",
			confidence: 2,
			why: `${shape.blobs} compact bright objects + HV ${shape.hv.toFixed(2)} — yard/apron morphology in a city ring.`
		};
		if (shape.hv >= .6 && shape.edge >= .11 && delta >= .1) return {
			klass: "earthwork",
			confidence: 2,
			why: `Rectilinear edges with dated change. Berm/compound cue, not a fighting-position ID.`
		};
		if (mode === "urban") return null;
	}
	if (shape.blobs >= 7 && sm.exg < .07) return {
		klass: "camp_buildup",
		confidence: 2,
		why: `${shape.blobs} compact objects on desert — camp/makeshift-pad morphology (SE Libya / Asosa-pattern prior). Human verify.`
	};
	if (delta >= .12 && sm.exg < .08) return {
		klass: delta >= .15 && sm.red > .02 ? "burn_scar" : "cargo_yard",
		confidence: 2,
		why: `Desert chip Δ ${delta.toFixed(3)}. New bright/scrape relative to compare date — phenology still possible.`
	};
	if (shape.blobs >= 4 && sm.exg < .08 && shape.edge >= .06) return {
		klass: "vehicle_park",
		confidence: 2,
		why: `${shape.blobs} compact bright objects on low-vegetation ground — vehicle-park / staging morphology. Type unresolvable at this grain.`
	};
	if (shape.hv >= .52 && shape.edge >= .08 && sm.exg < .07) return {
		klass: "earthwork",
		confidence: 2,
		why: `Linear HV ${shape.hv.toFixed(2)} · edge ${shape.edge.toFixed(2)} — possible bermed pad/compound.`
	};
	if (shape.blobs >= 3 && shape.edge >= .07 && sm.exg < .07) return {
		klass: "base_compound",
		confidence: 1,
		why: `${shape.blobs} compact objects · edge ${shape.edge.toFixed(2)} — unlisted pad/yard cue.`
	};
	return null;
}
async function scoreScanCell(cell, date, compareDate) {
	const bbox = boxOf(cell.lat, cell.lon, Math.min(cell.sector.step * .45, .045));
	const morph = await loadMorphChip(cell.lat, cell.lon, bbox);
	if (!morph.im) return null;
	const sm = stats(morph.im);
	const shape = morphScore(morph.im);
	if (!(cell.sector.mode === "desert" ? shape.blobs >= 3 || shape.hv >= .48 || shape.edge >= .09 : cell.sector.mode === "bda" ? shape.blobs >= 3 || shape.hv >= .4 || shape.edge >= .08 || sm.red > .02 : shape.blobs >= 5 || shape.hv >= .5 || shape.edge >= .11) || sm.exg > .12) return null;
	let delta = 0;
	let cloud = "clear";
	let datedLayer = "none";
	if (cell.sector.mode === "desert" || cell.sector.mode === "bda") {
		const after = await loadDatedChip(date, bbox);
		const before = await loadDatedChip(compareDate, bbox);
		const sa = stats(after.im);
		const sb = stats(before.im);
		cloud = after.im ? cloudClass(sa) : "clear";
		delta = mad(sb, sa);
		datedLayer = after.layer;
	}
	const found = (() => {
		const raw = classifyScan(shape, sm, delta, cloud, cell.sector.mode);
		if (!raw) return null;
		const region = deskRegionLabel(cell.lat, cell.lon) ?? ethChadLabel(cell.lat, cell.lon);
		if ((region === "Ethiopia" || region === "Chad" || region === "Libya") && (raw.klass === "base_compound" || raw.klass === "vehicle_park")) return {
			...raw,
			klass: "irregular_pad"
		};
		return raw;
	})();
	if (!found) return null;
	const hunts = [.../* @__PURE__ */ new Set([
		...huntsFromKlass(found.klass),
		...cell.sector.tags,
		...corridorTags(cell.lat, cell.lon)
	])];
	const region = deskRegionLabel(cell.lat, cell.lon);
	if ((region === "Ethiopia" || region === "Chad") && !hunts.includes("irreg")) hunts.push("irreg");
	if (inLibya(cell.lat, cell.lon) && !hunts.includes("chain")) hunts.push("chain");
	const meta = DETECT_KLASS[found.klass];
	const bda = found.klass === "burn_scar" || found.klass === "wreck_air" || found.klass === "wreck_bldg" || found.klass === "possible_damage";
	const ip = scoreIpPatterns({
		hunts,
		klass: found.klass,
		families: bda ? ["morphology", "damage"] : ["morphology"],
		hasAirMeet: hunts.includes("air") && hunts.includes("cargo"),
		region
	});
	const damageLine = bda ? ` ${IP_LANGUAGE.damage}` : "";
	const kurmukLine = region === "Ethiopia" || region === "Blue Nile" ? ` ${IP_LANGUAGE.kurmuk}` : "";
	return {
		id: `det-scan-${cell.sector.id}-${cellKey(cell.lat, cell.lon).replace(":", "-")}`,
		klass: found.klass,
		title: `Auto desk · ${meta.short} · ${cell.sector.name}`,
		body: `Autonomous I&P hunt of ${cell.sector.name}${region ? ` (${region})` : ""} — not a Twitter pin. ${found.why} ${IP_LANGUAGE.ownership.split(".")[0]}. Human verify on Esri/Google.${damageLine}${kurmukLine}`,
		lat: cell.lat,
		lon: cell.lon,
		...bbox,
		confidence: Math.min(found.confidence, ip.suggestedConfidence, 2),
		families: bda ? ["morphology", "damage"] : ["morphology"],
		techniques: [
			"chip",
			"obb",
			"cd",
			"spectral",
			"xai"
		],
		explain: `${found.why} Chip ${morph.layer}${datedLayer !== "none" ? ` · dated ${datedLayer}` : ""}. I&P families: ${ip.families.join(", ") || "none yet"}.`,
		hunts,
		cloud,
		change: datedLayer === "none" || cloud === "cloudy" || cloud === "unknown" ? void 0 : Math.round(delta * 1e3) / 1e3,
		date,
		compareDate,
		features: featuresFromShape(shape, sm, delta),
		ipFamilies: ip.families,
		ipCaution: ip.caution
	};
}
async function sweepTiles(args) {
	const cells = deskSweepCells(args.known, 40);
	const hits = (await pool(cells, 8, (c) => scoreScanCell(c, args.date, args.compareDate))).filter((h) => h != null);
	return {
		tried: cells.length,
		hits
	};
}
async function runDetect(args) {
	const fused = fuseDetect(args);
	const empty = {
		ranAt: (/* @__PURE__ */ new Date()).toISOString(),
		opticalTried: 0,
		opticalOk: 0,
		gridTried: 0,
		gridHits: 0
	};
	if (!args.optical) return {
		hits: fused,
		...empty,
		note: "Fusion-only this pass. Tile sweep runs when DET stays on."
	};
	const rank = (h) => (h.id.startsWith("det-scan-") ? 22 : 0) + (h.id.startsWith("det-rsf-") ? 18 : 0) + (h.id.startsWith("det-rep-") ? 10 : 0) + (h.id.startsWith("det-dmg-") || h.klass === "burn_scar" || h.klass === "wreck_air" || h.klass === "wreck_bldg" ? 12 : 0) + (h.hunts.includes("wire") ? 4 : 0) + (h.hunts.includes("rsf") || h.hunts.includes("chain") ? 8 : 0) + (h.hunts.includes("bda") ? 7 : 0) + (h.hunts.includes("camp") || h.hunts.includes("irreg") ? 5 : 0) + h.families.length * 3 + h.hunts.length * 2 + (h.klass === "possible_damage" || h.klass === "camp_buildup" ? 8 : 0) + (h.klass === "irregular_pad" ? 7 : 0) + (h.klass === "cargo_yard" || h.klass === "maritime" || h.klass === "vehicle_park" ? 5 : 0) + (h.klass === "earthwork" || h.klass === "pol_storage" ? 4 : 0) + (h.klass === "airfield_activity" ? 3 : 0) + h.confidence;
	const known = [
		...SITES.map((s) => ({
			lat: s.lat,
			lon: s.lon
		})),
		...SEED_REPORTS.map((r) => ({
			lat: r.lat,
			lon: r.lon
		})),
		...rsfWatchPins().map((w) => ({
			lat: w.lat,
			lon: w.lon
		})),
		...fused.map((h) => ({
			lat: h.lat,
			lon: h.lon
		}))
	];
	const pinTop = [...fused].sort((a, b) => rank(b) - rank(a)).slice(0, 28);
	const [scoredPins, grid] = await Promise.all([pool(pinTop, 6, (h) => scoreChip(h, args.date, args.compareDate)), sweepTiles({
		known,
		date: args.date,
		compareDate: args.compareDate
	})]);
	const pinOk = scoredPins.filter((h) => h.cloud !== "unknown").length;
	const byId = new Map(scoredPins.map((h) => [h.id, h]));
	const pinHits = fused.map((h) => byId.get(h.id) ?? h);
	const hits = [...grid.hits, ...pinHits].sort((a, b) => {
		const ta = a.date ?? "";
		const tb = b.date ?? "";
		if (a.id.startsWith("det-scan-") !== b.id.startsWith("det-scan-")) return a.id.startsWith("det-scan-") ? -1 : 1;
		if (ta !== tb) return tb.localeCompare(ta);
		return rank(b) - rank(a);
	});
	const bdaN = hits.filter((h) => h.hunts.includes("bda") || h.klass === "burn_scar" || h.klass === "wreck_air" || h.klass === "wreck_bldg").length;
	const campN = hits.filter((h) => h.klass === "camp_buildup" || h.klass === "camp_grid" || h.hunts.includes("camp")).length;
	return {
		hits,
		ranAt: (/* @__PURE__ */ new Date()).toISOString(),
		opticalTried: pinTop.length + grid.tried,
		opticalOk: pinOk + grid.hits.filter((h) => h.cloud !== "unknown").length,
		gridTried: grid.tried,
		gridHits: grid.hits.length,
		note: `RSF I&P desk (multi-sign, not ownership): ${grid.tried} blank tiles · ${grid.hits.length} new morphology · ${campN} camp/build-up cues · ${bdaN} BDA/scrape cues · ${pinOk}/${pinTop.length} watch pins chipped. Kurmuk / Ethiopia · Libya–Darfur · Blue Nile · Chad. Candidates only — Confirm/Reject trains the chip model.`
	};
}
var RADIUS_KM = 40;
/** Pull place names from a pasted social/news claim using the theater gazetteer. */
function guessPlacesFromClaim(text) {
	const hay = text.toLowerCase();
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const g of GAZETTEER) {
		const keys = [g.name, ...g.aliases].map((a) => a.toLowerCase());
		let bestIdx = -1;
		let bestKey = "";
		for (const k of keys) {
			if (k.length < 3) continue;
			const m = new RegExp(`(?:^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:[^a-z0-9]|$)`, "i").exec(hay);
			if (!m || m.index == null) continue;
			if (bestIdx < 0 || m.index < bestIdx) {
				bestIdx = m.index;
				bestKey = k;
			}
		}
		if (bestIdx < 0) continue;
		const id = g.name.toLowerCase();
		if (seen.has(id)) continue;
		seen.add(id);
		out.push({
			name: g.name,
			lat: g.lat,
			lon: g.lon,
			precise: g.precise,
			why: `Matched “${bestKey}” in the claim`,
			idx: bestIdx
		});
	}
	return out.sort((a, b) => a.idx - b.idx || Number(b.precise) - Number(a.precise)).slice(0, 8).map(({ idx: _idx, ...g }) => g);
}
function placeNear(lat, lon) {
	let best = null;
	for (const g of GAZETTEER.filter((x) => x.precise)) {
		const km = haversineKm(lat, lon, g.lat, g.lon);
		if (!best || km < best.km) best = {
			name: g.name,
			km
		};
	}
	if (best && best.km <= 55) return best.name;
	return `${lat.toFixed(3)}°, ${lon.toFixed(3)}°`;
}
function tokensFor(hit, place) {
	const raw = [
		place,
		hit.title,
		hit.body,
		DETECT_KLASS[hit.klass]?.label ?? hit.klass,
		hit.klass.replace(/_/g, " ")
	].join(" ").toLowerCase().match(/[a-z]{3,}/g) ?? [];
	const stop = /* @__PURE__ */ new Set([
		"the",
		"and",
		"for",
		"with",
		"from",
		"that",
		"this",
		"near",
		"possible",
		"observation",
		"morphology",
		"activity",
		"cluster",
		"objects",
		"unresolved",
		"sudan",
		"south",
		"north",
		"west",
		"east"
	]);
	return [...new Set(raw.filter((t) => !stop.has(t)))].slice(0, 14);
}
/** Gather FIRMS + news + archive near a point — for "can this claim be confirmed?" */
function packTileArea(opts) {
	const { hit, firms, news } = opts;
	const placeLabel = placeNear(hit.lat, hit.lon);
	const toks = tokensFor({
		klass: hit.klass ?? "unresolved_objects",
		title: hit.title ?? placeLabel,
		body: hit.body ?? ""
	}, placeLabel);
	const firmRows = firms.map((f) => ({
		id: f.id,
		lat: f.lat,
		lon: f.lon,
		frp: f.frp,
		klass: f.klass,
		acq: `${f.acqDate} ${f.acqTime}`,
		km: haversineKm(hit.lat, hit.lon, f.lat, f.lon)
	})).filter((f) => f.km <= RADIUS_KM).sort((a, b) => b.frp - a.frp).slice(0, 12);
	const headlines = [];
	const seen = /* @__PURE__ */ new Set();
	for (const pt of news?.points ?? []) {
		const km = haversineKm(hit.lat, hit.lon, pt.lat, pt.lon);
		if (km > RADIUS_KM) continue;
		for (const a of pt.articles.slice(0, 3)) {
			const id = a.url || a.title;
			if (seen.has(id)) continue;
			seen.add(id);
			headlines.push({
				id,
				title: a.title,
				source: pt.name,
				url: a.url,
				date: null,
				why: "geo",
				km
			});
		}
	}
	for (const it of news?.items ?? []) {
		const hay = `${it.title} ${it.source}`.toLowerCase();
		if (!toks.some((t) => hay.includes(t))) continue;
		if (seen.has(it.id) || seen.has(it.url)) continue;
		seen.add(it.id);
		headlines.push({
			id: it.id,
			title: it.title,
			source: it.source,
			url: it.url,
			date: it.date,
			why: "keyword"
		});
	}
	const reports = [];
	for (const r of [...opts.customReports ?? [], ...SEED_REPORTS]) {
		const km = haversineKm(hit.lat, hit.lon, r.lat, r.lon);
		if (km > RADIUS_KM) continue;
		reports.push({
			id: r.id,
			title: r.title,
			place: r.place,
			date: r.date,
			sourceLabel: r.sourceLabel,
			sourceUrl: r.sourceUrl,
			km,
			kind: "archive"
		});
	}
	for (const w of RSF_WATCH) {
		const km = haversineKm(hit.lat, hit.lon, w.lat, w.lon);
		if (km > RADIUS_KM) continue;
		reports.push({
			id: w.id,
			title: w.name,
			place: w.name,
			date: w.lastSeen,
			sourceLabel: w.sourceLabel,
			sourceUrl: w.sourceUrl,
			km,
			kind: "rsf-watch"
		});
	}
	for (const g of opts.gdelt ?? []) {
		const km = haversineKm(hit.lat, hit.lon, g.lat, g.lon);
		if (km > RADIUS_KM) continue;
		reports.push({
			id: g.id,
			title: g.name,
			place: g.country || g.name,
			date: g.date.slice(0, 10),
			sourceLabel: g.source || "GDELT",
			km,
			kind: "gdelt"
		});
	}
	reports.sort((a, b) => a.km - b.km);
	return {
		placeLabel,
		firms: firmRows,
		headlines: headlines.slice(0, 14),
		reports: reports.slice(0, 12),
		links: imageryLinks(hit.lat, hit.lon, 14, opts.date)
	};
}
createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("a067800715f552e0f66db8a23b493aed4d2331e45452b1404b93764335784aec"));
//#endregion
export { rsfWatchResolved as _, LOOK_CUES as a, PAD_CONFIRM_CHECKLIST as c, fuseDetect as d, geocodePlacesClient as f, placeNear as g, parseCoord as h, IP_LANGUAGE as i, RSF_WATCH as l, packTileArea as m, HUNTS as n, LOOK_DATASETS as o, guessPlacesFromClaim as p, IP_FAMILIES as r, LOOK_EXAMPLES as s, DETECT_KLASS as t, WHY_LABEL as u, runDetect as v, searchPlaces as y };
