//#region node_modules/.nitro/vite/services/ssr/assets/techniques-CfsY4ehZ.js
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
	}
];
/** Flat checklist strings for the imagery hunt card. */
var PAD_CONFIRM_CHECKLIST = LOOK_CUES.map((c) => c.label);
var TECHNIQUES = [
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
		playbook: "Bitemporal change detection (Siamese / UNet-diff / DS_UNet / ChaBuD)",
		weRun: "Mean absolute RGB difference on a 96 px downsample. High Δ + not-cloudy → possible_change.",
		limit: "Phenology, flood, harvest, and new metal roofs all light up. Change ≠ damage ≠ strike."
	},
	{
		id: "spectral",
		playbook: "NDVI / NBR / NDWI and Remote-Sensing-Indices-Derivation-Tool",
		weRun: "RGB proxies only: Excess Green (2G−R−B) for vegetation scrape, luma for yards/roofs, redness for scorch. HLS WMS is 3-band true color, not MSI.",
		limit: "True NBR needs SWIR. FIRMS is the thermal stand-in, never a burn-severity map."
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
		playbook: "Satellite image time series / ConvLSTM / EarthPT",
		weRun: "Paired dates from the date strip (scene vs compare) plus 24 h FIRMS. Not a full SITS encoder.",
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
		playbook: "Prithvi, Clay, SpectralGPT, TerraTorch, DOFA",
		weRun: "Not loaded. This workbench is classical proxies + public feeds so it runs without a GPU.",
		limit: "A foundation-model pass would still be a candidate list for the same human review."
	}
];
var TECHNIQUE_BY_ID = Object.fromEntries(TECHNIQUES.map((t) => [t.id, t]));
//#endregion
export { TECHNIQUES as a, PAD_CONFIRM_CHECKLIST as i, LOOK_DATASETS as n, TECHNIQUE_BY_ID as o, LOOK_EXAMPLES as r, LOOK_CUES as t };
