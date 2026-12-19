/**
 * Integration map for https://github.com/stars/hamzahelhafdaoui/lists/sat-imag
 *
 * Browser-first: viewers and formulas are wired into Find / imagery links.
 * Training repos stay lookbook or offline-ref — no torch / YOLO weights in the client.
 * Observation / documentation only. Not a targeting or fire-control stack.
 */

export type SatImagKind =
  | "viewer"
  | "index"
  | "catalog"
  | "dataset"
  | "technique"
  | "model"
  | "tool"
  | "agent";

export type SatImagWire =
  /** Deep-linked or in-map today */
  | "wired"
  /** Shown in Find lookbook / Methods as practice material */
  | "lookbook"
  /** Cited only; needs Colab / host Python / GPU */
  | "offline-ref";

export interface SatImagEntry {
  id: string;
  repo: string;
  href: string;
  kind: SatImagKind;
  wire: SatImagWire;
  /** One-line what we took */
  use: string;
  note?: string;
}

/** Curated OSINT spectral indices (from awesome-spectral-indices). */
export interface SpectralIndexCue {
  id: string;
  short: string;
  long: string;
  formula: string;
  domain: "vegetation" | "water" | "burn" | "urban" | "moisture";
  /** When an analyst should open this */
  when: string;
  /** EO Browser layerId when a default layer exists */
  eoLayerId?: string;
  /** Custom-scripts docs when no stock layer */
  customScriptHref?: string;
}

export const SAT_IMAG_SOURCE =
  "https://github.com/stars/hamzahelhafdaoui/lists/sat-imag";

export const SAT_IMAG_CATALOG: SatImagEntry[] = [
  {
    id: "worldview",
    repo: "nasa-gibs/worldview",
    href: "https://github.com/nasa-gibs/worldview",
    kind: "viewer",
    wire: "wired",
    use: "NASA Worldview deep links (VIIRS true color + HLS S30) from every Find pin.",
  },
  {
    id: "spectral-indices",
    repo: "awesome-spectral-indices/awesome-spectral-indices",
    href: "https://github.com/awesome-spectral-indices/awesome-spectral-indices",
    kind: "index",
    wire: "wired",
    use: "NDVI / NDWI / NBR / NDMI / NDBI / UI formulas + EO Browser layer chips in Find.",
  },
  {
    id: "sidl-techniques",
    repo: "satellite-image-deep-learning/techniques",
    href: "https://github.com/satellite-image-deep-learning/techniques",
    kind: "technique",
    wire: "wired",
    use: "Playbook already mapped in src/lib/techniques.ts onto what this desk actually runs.",
  },
  {
    id: "sidl-datasets",
    repo: "satellite-image-deep-learning/datasets",
    href: "https://github.com/satellite-image-deep-learning/datasets",
    kind: "dataset",
    wire: "lookbook",
    use: "Dataset index for Colab / Path B practice — not loaded at runtime.",
  },
  {
    id: "stac-spec",
    repo: "radiantearth/stac-spec",
    href: "https://github.com/radiantearth/stac-spec",
    kind: "catalog",
    wire: "wired",
    use: "STAC Browser + Element84 Earth Search bbox queries from Find imagery links.",
  },
  {
    id: "awesome-sentinel",
    repo: "kr-stn/awesome-sentinel",
    href: "https://github.com/kr-stn/awesome-sentinel",
    kind: "catalog",
    wire: "lookbook",
    use: "Sentinel ecosystem index; viewers we still deep-link are Copernicus / EO Browser / LandViewer.",
  },
  {
    id: "awesome-eo-code",
    repo: "acgeospatial/awesome-earthobservation-code",
    href: "https://github.com/acgeospatial/awesome-earthobservation-code",
    kind: "catalog",
    wire: "lookbook",
    use: "EO code cookbook — Methods appendix points here for offline notebooks.",
  },
  {
    id: "awesome-sat-datasets",
    repo: "chrieke/awesome-satellite-imagery-datasets",
    href: "https://github.com/chrieke/awesome-satellite-imagery-datasets",
    kind: "dataset",
    wire: "lookbook",
    use: "Labeled EO datasets list for detector practice outside the sitroom.",
  },
  {
    id: "geo-data-catalogs",
    repo: "opengeos/geospatial-data-catalogs",
    href: "https://github.com/opengeos/geospatial-data-catalogs",
    kind: "catalog",
    wire: "lookbook",
    use: "Broad geospatial data catalogs; complements Planetary Computer explorer link.",
  },
  {
    id: "gmlette",
    repo: "plant99/felicette",
    href: "https://github.com/plant99/felicette",
    kind: "tool",
    wire: "offline-ref",
    use: "CLI Landsat RGB composites — host-local; desk uses browser Worldview / Copernicus instead.",
  },
  {
    id: "sentinelsat",
    repo: "sentinelsat/sentinelsat",
    href: "https://github.com/sentinelsat/sentinelsat",
    kind: "tool",
    wire: "offline-ref",
    use: "Legacy SciHub API client (mostly retired). Prefer Copernicus Browser / CDSE / STAC.",
    note: "Do not teach SciHub login as the primary path.",
  },
  {
    id: "sentinelhub-py",
    repo: "sentinel-hub/sentinelhub-py",
    href: "https://github.com/sentinel-hub/sentinelhub-py",
    kind: "tool",
    wire: "offline-ref",
    use: "Python SDK for Sentinel Hub. Browser path: EO Browser + custom-scripts NBR/NDWI.",
  },
  {
    id: "torchgeo",
    repo: "torchgeo/torchgeo",
    href: "https://github.com/torchgeo/torchgeo",
    kind: "model",
    wire: "offline-ref",
    use: "PyTorch datasets / models for Colab Path C — not a browser dependency.",
  },
  {
    id: "changeformer",
    repo: "wgcban/ChangeFormer",
    href: "https://github.com/wgcban/ChangeFormer",
    kind: "model",
    wire: "lookbook",
    use: "Transformer change-detection method cited for before/after framing; desk runs classical Δ RGB + AUTO CHANGE SCAN.",
  },
  {
    id: "robosat",
    repo: "mapbox/robosat",
    href: "https://github.com/mapbox/robosat",
    kind: "model",
    wire: "offline-ref",
    use: "Historic feature-extraction pipeline — conceptual ancestor of chip / OSM weak labels.",
  },
  {
    id: "sits",
    repo: "e-sensing/sits",
    href: "https://github.com/e-sensing/sits",
    kind: "technique",
    wire: "lookbook",
    use: "Satellite image time series methods; desk uses paired dates + FIRMS, not a full SITS encoder.",
  },
  {
    id: "tessera",
    repo: "ucam-eo/tessera",
    href: "https://github.com/ucam-eo/tessera",
    kind: "model",
    wire: "offline-ref",
    use: "EO foundation / embedding research — same lane as Prithvi/Clay; not loaded here.",
  },
  {
    id: "ships-datasets",
    repo: "jasonmanesis/Satellite-Imagery-Datasets-Containing-Ships",
    href: "https://github.com/jasonmanesis/Satellite-Imagery-Datasets-Containing-Ships",
    kind: "dataset",
    wire: "lookbook",
    use: "Ship-label dataset index for AIS-gap practice (Red Sea / Hormuz), never cargo claims.",
  },
  {
    id: "planet-notebooks",
    repo: "planetlabs/notebooks",
    href: "https://github.com/planetlabs/notebooks",
    kind: "catalog",
    wire: "lookbook",
    use: "Planet education notebooks — commercial API; desk stays on free S2/HLS/VIIRS browse.",
  },
  {
    id: "gmlette-geo-ml",
    repo: "deepVector/geospatial-machine-learning",
    href: "https://github.com/deepVector/geospatial-machine-learning",
    kind: "catalog",
    wire: "lookbook",
    use: "Geospatial ML reading list for Path A/B/C curriculum.",
  },
  {
    id: "aleph",
    repo: "Belluxx/Aleph",
    href: "https://github.com/Belluxx/Aleph",
    kind: "agent",
    wire: "lookbook",
    use: "Photo geolocation agent patterns → GEOLOCATE cues (skyline, OSM geometry, sun angle) — not the agent runtime.",
  },
  {
    id: "geo-sleuth",
    repo: "Oldcircle/geo-sleuth",
    href: "https://github.com/Oldcircle/geo-sleuth",
    kind: "agent",
    wire: "lookbook",
    use: "Geolocation sleuth checklist folded into Find lookbook; claims still need human pin + sat confirm.",
  },
  {
    id: "geointel",
    repo: "kbhujbal/GeoIntel-satellite_military_asset_classification_CNN",
    href: "https://github.com/kbhujbal/GeoIntel-satellite_military_asset_classification_CNN",
    kind: "model",
    wire: "offline-ref",
    use: "Military-asset CNN for offline study of morphology classes only.",
    note: "Ethics: no in-app weights, no vehicle type-ID at 10 m, no targeting language. Observation morphology ≠ identification.",
  },
];

export const SPECTRAL_INDEX_CUES: SpectralIndexCue[] = [
  {
    id: "ndvi",
    short: "NDVI",
    long: "Normalized Difference Vegetation Index",
    formula: "(N − R) / (N + R)",
    domain: "vegetation",
    when: "Camp clearing, berm scrape, and dirt-strip vegetation reclaim vs prior green.",
    eoLayerId: "3_NDVI",
  },
  {
    id: "ndwi",
    short: "NDWI",
    long: "Normalized Difference Water Index (McFeeters)",
    formula: "(G − N) / (G + N)",
    domain: "water",
    when: "Flood, irrigation canals, and wet scrape next to camps or berms.",
    eoLayerId: "7_NDWI",
  },
  {
    id: "nbr",
    short: "NBR",
    long: "Normalized Burn Ratio",
    formula: "(N − S2) / (N + S2)",
    domain: "burn",
    when: "Fuel depot / petrol / burn-ring claims — needs SWIR; pair with FIRMS timing.",
    eoLayerId: "6_SWIR",
    customScriptHref: "https://custom-scripts.sentinel-hub.com/custom-scripts/sentinel-2/nbr/",
  },
  {
    id: "ndmi",
    short: "NDMI",
    long: "Normalized Difference Moisture Index",
    formula: "(N − S1) / (N + S1)",
    domain: "moisture",
    when: "Moisture stress and fresh earthworks before roofs finish.",
    eoLayerId: "5_MOISTURE_INDEX",
  },
  {
    id: "ndbi",
    short: "NDBI",
    long: "Normalized Difference Built-up Index",
    formula: "(S1 − N) / (S1 + N)",
    domain: "urban",
    when: "New hardstand / roof metal vs scrub — urban false-color companion.",
    eoLayerId: "4_FALSE_COLOR_URBAN",
  },
  {
    id: "ui",
    short: "UI",
    long: "Urban Index",
    formula: "(S2 − N) / (S2 + N)",
    domain: "urban",
    when: "Built-up expansion around compounds; confirm with true-color morphology.",
    eoLayerId: "4_FALSE_COLOR_URBAN",
  },
];

export type GeolocateCueId =
  | "skyline"
  | "osm-geometry"
  | "sun-shadow"
  | "road-network"
  | "landcover"
  | "text-clue";

export interface GeolocateCue {
  id: GeolocateCueId;
  label: string;
  why: string;
  source: "Aleph" | "geo-sleuth" | "both";
}

/** Photo → place assist checklist adapted from Aleph / geo-sleuth (human-driven). */
export const GEOLOCATE_CUES: GeolocateCue[] = [
  {
    id: "skyline",
    label: "Skyline / horizon landmarks",
    why: "Mountains, towers, river bends in frame must match the sat pin — not just a named town.",
    source: "both",
  },
  {
    id: "osm-geometry",
    label: "OSM road / building geometry match",
    why: "Compare junction angles and compound footprints on OSM vs the still before trusting the gazetteer.",
    source: "Aleph",
  },
  {
    id: "sun-shadow",
    label: "Sun angle / shadow direction",
    why: "Shadow direction constrains time-of-day and hemisphere; reject impossible sun for the claimed date.",
    source: "geo-sleuth",
  },
  {
    id: "road-network",
    label: "Road network topology",
    why: "T-junctions, roundabouts, and dual carriageways are stronger than a single building color.",
    source: "both",
  },
  {
    id: "landcover",
    label: "Landcover / soil color context",
    why: "Sahel scrub vs irrigated Gezira green vs desert gravel — NDVI/true-color must agree with the still.",
    source: "geo-sleuth",
  },
  {
    id: "text-clue",
    label: "Text / signage / language cues (open source only)",
    why: "Shop signs and plates are leads, never sole proof. Do not scrape private accounts for dox.",
    source: "Aleph",
  },
];

export function satImagByWire(wire: SatImagWire): SatImagEntry[] {
  return SAT_IMAG_CATALOG.filter((e) => e.wire === wire);
}

export function spectralEoHref(lat: number, lon: number, zoom: number, layerId: string): string {
  const la = lat.toFixed(5);
  const ln = lon.toFixed(5);
  const z = Math.max(8, Math.min(18, Math.round(zoom)));
  return `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=${layerId}`;
}
