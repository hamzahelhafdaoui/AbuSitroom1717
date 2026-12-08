/**
 * OSINT imagery lookbook — what public analysts (e.g. AfriMEOSINT-style posts) tend to
 * confirm on sat browse, plus open datasets for practice. Observation / documentation only.
 * Patterns summarized from public reporting; not a copy of any account's posts.
 */

export type LookCueKind =
  | "airfield"
  | "compound"
  | "damage"
  | "logistics"
  | "encircle"
  | "thermal"
  | "geolocate"
  | "change";

export interface LookCue {
  id: string;
  kind: LookCueKind;
  label: string;
  why: string;
  /** What resolution / source usually works */
  sourceHint: string;
}

export interface LookExample {
  id: string;
  title: string;
  pattern: string;
  lookFor: string[];
  /** Public write-ups / accounts (no scraped post bodies) */
  refs: { label: string; href: string }[];
}

export interface LookDataset {
  id: string;
  name: string;
  use: string;
  href: string;
  license: string;
}

/** Expanded pad / scene checklist driven by real East Africa / Sudan OSINT patterns. */
export const LOOK_CUES: LookCue[] = [
  {
    id: "apron-count",
    kind: "airfield",
    label: "Apron / hardstand object count band",
    why: "Large airframes and dense pads show at ~3–10 m; count bands, do not type-ID.",
    sourceHint: "Planet / Maxar when available; Sentinel-2 for pad churn only",
  },
  {
    id: "dirt-runway",
    kind: "airfield",
    label: "New or disused dirt strip",
    why: "AfriMEOSINT-style work often flags late-built dirt runways near camps that later go quiet.",
    sourceHint: "Sentinel-2 time series; compare dry-season clears",
  },
  {
    id: "drone-shelter",
    kind: "airfield",
    label: "Shelter excavation / new hangar pads",
    why: "Fresh scrape, berms, or rectangular pads near military apron sections show before roofs finish.",
    sourceHint: "High-res preferred; Sentinel-2 catches bare-earth change",
  },
  {
    id: "sam-radar",
    kind: "compound",
    label: "Circular / star SAM layouts, radar dishes, revetted bunkers",
    why: "Compound expansion posts call out SAM rings, radar, ammo berms, field hospitals as a set.",
    sourceHint: "High-res; do not invent from 10 m alone",
  },
  {
    id: "tent-camp",
    kind: "compound",
    label: "Tentage / temporary roofing clusters",
    why: "Mercenary / logistics camps near airports show as dense light roofs vs empty scrub.",
    sourceHint: "Planet / high-res; corroborate with open reporting",
  },
  {
    id: "substation",
    kind: "damage",
    label: "Power transformer / substation scarring",
    why: "RSF/SAF drone-strike threads often confirm knocked transformers and blackout claims.",
    sourceHint: "Pre/post Copernicus; look for dark stain + bent buswork shadows",
  },
  {
    id: "fuel-depot",
    kind: "damage",
    label: "Fuel / petrol storage hit or burn ring",
    why: "Market and depot strikes (e.g. Abyei-style claims) show scorch rings and tank shadows gone.",
    sourceHint: "Pre/post optical; FIRMS as cue only",
  },
  {
    id: "burnt-convoy",
    kind: "damage",
    label: "Linear burnt vehicle remnants",
    why: "Social video of burning convoys is checked against sat rows of dark hulls on the same road.",
    sourceHint: "High-res + dated social geolocation",
  },
  {
    id: "smoke-plume",
    kind: "thermal",
    label: "Smoke plumes on / near claim day",
    why: "Same-day smoke near later damage strengthens timing; cloud ≠ inactivity.",
    sourceHint: "VIIRS / true-color browse; FIRMS FRP nearby",
  },
  {
    id: "sand-berm",
    kind: "encircle",
    label: "Sand berm / siege ring growth",
    why: "El Fasher-style reporting tracks berms built over months to encircle a city.",
    sourceHint: "Sentinel-2 monthly mosaic; measure berm length change",
  },
  {
    id: "yard-pack",
    kind: "logistics",
    label: "Vehicle yard packing vs empty apron",
    why: "Logistics surge shows as linear rows; empty after dispersal or strike.",
    sourceHint: "Compare two clear dates same season",
  },
  {
    id: "airlift-corroboration",
    kind: "logistics",
    label: "Cargo airlift / ADS-B corridor (corroboration only)",
    why: "AfriMEOSINT-style posts pair pad imagery with IL-76 / cargo routes — never sole proof.",
    sourceHint: "In-app flights layer + public ADS-B; imagery still required",
  },
  {
    id: "skyline-match",
    kind: "geolocate",
    label: "Skyline / horizon match before trusting the town name",
    why: "Aleph / geo-sleuth style: mountains, towers, river bends must agree with the sat pin.",
    sourceHint: "Worldview + Google Earth tilt; reject gazetteer-only hits",
  },
  {
    id: "osm-geometry",
    kind: "geolocate",
    label: "OSM junction / compound geometry vs still",
    why: "Road topology and footprints beat a single building color match.",
    sourceHint: "OSM layer on + high-res morphology",
  },
  {
    id: "bitemporal-clear",
    kind: "change",
    label: "Two clear dates, same season (ChangeFormer framing)",
    why: "Before/after only counts when both scenes are clear; phenology is not damage.",
    sourceHint: "AUTO CHANGE SCAN + Copernicus pre/post; classical Δ RGB here, not ChangeFormer weights",
  },
  {
    id: "swir-burn",
    kind: "change",
    label: "SWIR / NBR for burn rings after FIRMS cue",
    why: "Thermal anomaly first, then SWIR darkening — RGB alone misreads shadow.",
    sourceHint: "EO Browser SWIR + NBR custom-script; FIRMS window",
  },
];

/** Short practice patterns — observation language only. */
export const LOOK_EXAMPLES: LookExample[] = [
  {
    id: "substation-strike",
    title: "Claim: drone hit on a power substation",
    pattern: "Paste the claim → Find the town → open Copernicus pre/post → check transformers.",
    lookFor: [
      "Darkened / collapsed transformer yard vs prior clear day",
      "Nearby fuel tanks or petrol depots also scarred",
      "FIRMS or smoke the strike window (absence ≠ miss)",
    ],
    refs: [
      { label: "@AfriMEOSINT (X)", href: "https://x.com/AfriMEOSINT" },
      { label: "Copernicus Browser", href: "https://browser.dataspace.copernicus.eu/" },
      { label: "EOS LandViewer", href: "https://eos.com/landviewer/" },
    ],
  },
  {
    id: "berm-encircle",
    title: "Claim: city encircled / berm building",
    pattern: "Fly the city edge → monthly Sentinel clears → measure berm growth; do not invent bodies at 10 m.",
    lookFor: [
      "Continuous sand berm or trench line advancing over weeks",
      "Fresh scrape scars along the ring",
      "Smoke clusters inside the ring on assault days (separate high-res / NGO imagery for atrocity claims)",
    ],
    refs: [
      { label: "France 24 / Yale HRL El Fasher coverage", href: "https://www.france24.com/en/africa/20251031-sudan-photos-videos-el-fasher-massacres-rsf" },
      { label: "@AfriMEOSINT (X)", href: "https://x.com/AfriMEOSINT" },
    ],
  },
  {
    id: "dirt-strip-camp",
    title: "Claim: new dirt runway or camp near Nyala / South Darfur",
    pattern: "Gazetteer → Find → time-series for a strip that appears then goes disused.",
    lookFor: [
      "Linear cleared strip with turnaround scars",
      "Tent clusters or light roofs within a few km",
      "Later vegetation reclaim or tire tracks gone (disused)",
    ],
    refs: [
      { label: "@AfriMEOSINT (X)", href: "https://x.com/AfriMEOSINT" },
      {
        label: "Clandestine runways dataset (Sentinel-2 / Zindi)",
        href: "https://www.kaggle.com/datasets/iyeleon/clandenstine-runways-yolo-segmentation-dataset",
      },
    ],
  },
  {
    id: "compound-expansion",
    title: "Claim: foreign / PMPF / UAV base expansion",
    pattern: "Pin the HQ → high-res if you have it → checklist SAM/radar/bunkers as morphology, not ownership.",
    lookFor: [
      "New bermed pads, circular launch layouts, dish shadows",
      "Excavation around hangar / UCAV shelters",
      "Corroborate with open flight or press — imagery alone ≠ operator ID",
    ],
    refs: [
      { label: "@AfriMEOSINT (X)", href: "https://x.com/AfriMEOSINT" },
      {
        label: "Georgetown: airfield activity indicators",
        href: "https://guspatial.org/research/flight-operations/",
      },
    ],
  },
];

export const LOOK_DATASETS: LookDataset[] = [
  {
    id: "awesome-sentinel-2",
    name: "awesome-sentinel-2 (viewer / tool index)",
    use: "Curated S2 downloaders + viewers. Still useful today: EOS LandViewer, Sentinel Hub EO Browser (true / false color / NDVI). Sentinel Playground now redirects to Copernicus and drops the pin — use Copernicus Browser or EO Browser instead.",
    href: "https://github.com/ungarj/awesome-sentinel-2",
    license: "CC0",
  },
  {
    id: "clandestine-runways",
    name: "Clandestine / open runways (YOLO + masks)",
    use: "Practice spotting dirt and sealed strips on Sentinel-2 10 m patches.",
    href: "https://www.kaggle.com/datasets/iyeleon/clandenstine-runways-yolo-segmentation-dataset",
    license: "MIT (Zindi-derived)",
  },
  {
    id: "military-base-kaggle",
    name: "Military base detection (Kaggle)",
    use: "Coarse compound vs non-compound patches for detector practice.",
    href: "https://www.kaggle.com/datasets/srishtigupta2003/military-base-detection-dataset",
    license: "MIT",
  },
  {
    id: "bellingcat-rs4osint",
    name: "Bellingcat RS4OSINT — object detection chapter",
    use: "Tutorial path for training YOLO on free Sentinel/Planet ship labels (method transfer).",
    href: "https://bellingcat.github.io/RS4OSINT/C5_Object_Detection.html",
    license: "Tutorial / linked dataset terms",
  },
  {
    id: "georgetown-airfields",
    name: "Georgetown Spatial Lab — airfield indicators",
    use: "Rubric: apron vs shelter occupancy, fuel/munitions vehicle clusters, dispersal pads.",
    href: "https://guspatial.org/research/flight-operations/",
    license: "Public research write-up",
  },
  {
    id: "osint-blog-sat",
    name: "Satellite imagery OSINT field guide",
    use: "Resolution limits, dating, change detection traps (10 m cannot ID cars).",
    href: "https://osintblog.com/blog/satellite-imagery-osint",
    license: "Public article",
  },
  {
    id: "sat-imag-list",
    name: "sat-imag star list (full source set)",
    use: "Hamza's curated EO/ML/viewer list — this desk wires viewers + indices; models stay Colab/offline.",
    href: "https://github.com/stars/hamzahelhafdaoui/lists/sat-imag",
    license: "Upstream per repo",
  },
  {
    id: "awesome-spectral",
    name: "awesome-spectral-indices",
    use: "NDVI / NDWI / NBR / NDMI formulas used in Find spectral chips.",
    href: "https://github.com/awesome-spectral-indices/awesome-spectral-indices",
    license: "MIT",
  },
  {
    id: "nasa-worldview",
    name: "NASA Worldview (GIBS)",
    use: "Dated VIIRS + HLS browse deep-linked from every Find pin.",
    href: "https://github.com/nasa-gibs/worldview",
    license: "NASA open source",
  },
  {
    id: "changeformer",
    name: "ChangeFormer (method citation)",
    use: "Transformer change-detection paper/code — framing only; sitroom runs classical Δ + AUTO CHANGE SCAN.",
    href: "https://github.com/wgcban/ChangeFormer",
    license: "Upstream",
  },
  {
    id: "ships-sat-datasets",
    name: "Satellite imagery datasets containing ships",
    use: "Ship-label practice for AIS-gap corridors — never cargo or arms claims from hull class.",
    href: "https://github.com/jasonmanesis/Satellite-Imagery-Datasets-Containing-Ships",
    license: "Upstream per dataset",
  },
  {
    id: "chrieke-sat-datasets",
    name: "awesome-satellite-imagery-datasets",
    use: "Labeled EO datasets for Path B/C practice outside the browser.",
    href: "https://github.com/chrieke/awesome-satellite-imagery-datasets",
    license: "CC0 / upstream",
  },
  {
    id: "torchgeo",
    name: "TorchGeo",
    use: "PyTorch EO datasets/models for Colab — not a sitroom runtime dependency.",
    href: "https://github.com/torchgeo/torchgeo",
    license: "MIT",
  },
  {
    id: "sidl-techniques",
    name: "satellite-image-deep-learning / techniques",
    use: "Playbook already mapped onto chip / cloud / change / weak-label techniques in-app.",
    href: "https://github.com/satellite-image-deep-learning/techniques",
    license: "Upstream",
  },
  {
    id: "aleph-geoloc",
    name: "Aleph (photo geolocation patterns)",
    use: "Checklist cues only (skyline, OSM geometry) — agent runtime not embedded.",
    href: "https://github.com/Belluxx/Aleph",
    license: "Upstream",
  },
  {
    id: "geo-sleuth",
    name: "geo-sleuth",
    use: "Geolocation sleuth steps folded into Find lookbook GEOLOCATE cues.",
    href: "https://github.com/Oldcircle/geo-sleuth",
    license: "Upstream",
  },
];

/** Flat checklist strings for the imagery hunt card. */
export const PAD_CONFIRM_CHECKLIST = LOOK_CUES.map((c) => c.label);

export function cuesByKind(kind: LookCueKind): LookCue[] {
  return LOOK_CUES.filter((c) => c.kind === kind);
}
