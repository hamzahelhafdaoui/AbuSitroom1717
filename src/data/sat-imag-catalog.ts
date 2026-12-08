/**
 * Hamzah's sat-imag star list → ORBIT desks.
 * https://github.com/stars/hamzahelhafdaoui/lists/sat-imag
 * We integrate workflows and public APIs in-browser — not every Python stack.
 */

export type OrbitDeskId =
  | "browse"
  | "locate"
  | "indices"
  | "change"
  | "detect"
  | "catalog"
  | "techniques"
  | "acquire";

export interface StarSource {
  owner: string;
  repo: string;
  blurb: string;
  desks: OrbitDeskId[];
  how: string;
}

export const SAT_IMAG_STARS: StarSource[] = [
  {
    owner: "satellite-image-deep-learning",
    repo: "techniques",
    blurb: "DL techniques for satellite & aerial imagery",
    desks: ["techniques", "detect", "change"],
    how: "Playbook for chip / cloud / change / OBB / SITS methods we expose as honest local proxies.",
  },
  {
    owner: "Oldcircle",
    repo: "geo-sleuth",
    blurb: "Agent skill that finds where a photo was taken",
    desks: ["locate"],
    how: "Claim → place → OSM/geometry cues → imagery confirm checklist (pad hunt).",
  },
  {
    owner: "torchgeo",
    repo: "torchgeo",
    blurb: "Datasets, samplers, transforms, pretrained EO models",
    desks: ["catalog", "techniques"],
    how: "Dataset + sampler vocabulary in Catalog; model families listed as not-loaded in Techniques.",
  },
  {
    owner: "chrieke",
    repo: "awesome-satellite-imagery-datasets",
    blurb: "Annotated sat imagery training datasets",
    desks: ["catalog", "detect"],
    how: "Seed entries for detection / segmentation dataset cards.",
  },
  {
    owner: "mapbox",
    repo: "robosat",
    blurb: "Semantic segmentation: buildings, roads, water, clouds",
    desks: ["detect"],
    how: "Class taxonomy + morphology review — no U-Net weights in client.",
  },
  {
    owner: "nasa-gibs",
    repo: "worldview",
    blurb: "Browse global full-resolution satellite imagery",
    desks: ["browse"],
    how: "GIBS WMTS layers on the Browse map (MODIS / VIIRS / true-color).",
  },
  {
    owner: "plant99",
    repo: "felicette",
    blurb: "Satellite imagery for dummies",
    desks: ["acquire", "browse"],
    how: "Simple acquire path: pin → open Copernicus / LandViewer / EO Browser.",
  },
  {
    owner: "acgeospatial",
    repo: "awesome-earthobservation-code",
    blurb: "Curated EO code & tutorials",
    desks: ["catalog", "techniques"],
    how: "Linked under Catalog as the EO code shelf.",
  },
  {
    owner: "satellite-image-deep-learning",
    repo: "datasets",
    blurb: "Datasets for DL with sat & aerial imagery",
    desks: ["catalog"],
    how: "Cross-linked dataset cards next to awesome lists.",
  },
  {
    owner: "awesome-spectral-indices",
    repo: "awesome-spectral-indices",
    blurb: "Curated spectral indices for remote sensing",
    desks: ["indices"],
    how: "NDVI / NDWI / NBR / NDBI formulas + band maps in Indices desk.",
  },
  {
    owner: "sentinelsat",
    repo: "sentinelsat",
    blurb: "Search & download Copernicus Sentinel images",
    desks: ["acquire"],
    how: "Acquire deep-links + STAC search substitute (no CDSE login in-browser).",
  },
  {
    owner: "Belluxx",
    repo: "Aleph",
    blurb: "Give sat imagery, terrain, buildings, streetview to an LLM",
    desks: ["locate", "acquire"],
    how: "Context pack: pin + imagery links + checklist for an analyst/LLM handoff.",
  },
  {
    owner: "radiantearth",
    repo: "stac-spec",
    blurb: "SpatioTemporal Asset Catalog specification",
    desks: ["browse", "acquire"],
    how: "Element84 Earth Search STAC queries power Browse / Acquire scene lists.",
  },
  {
    owner: "sentinel-hub",
    repo: "sentinelhub-py",
    blurb: "Download & process imagery via Sentinel Hub",
    desks: ["acquire", "indices"],
    how: "EO Browser layer deep-links (true color, false color, NDVI).",
  },
  {
    owner: "ucam-eo",
    repo: "tessera",
    blurb: "Foundation model for time-series satellite imagery",
    desks: ["techniques", "change"],
    how: "Listed as foundation-model path we do not load; Change desk stays classical.",
  },
  {
    owner: "deepVector",
    repo: "geospatial-machine-learning",
    blurb: "ML resources for geospatial data science",
    desks: ["catalog", "techniques"],
    how: "Background reading shelf in Catalog.",
  },
  {
    owner: "planetlabs",
    repo: "notebooks",
    blurb: "Interactive notebooks from Planet Engineering",
    desks: ["catalog", "techniques"],
    how: "Commercial Planet path noted; ORBIT stays on open STAC / GIBS.",
  },
  {
    owner: "opengeos",
    repo: "geospatial-data-catalogs",
    blurb: "Open geospatial datasets on AWS, EE, PC, NASA CMR, STAC",
    desks: ["catalog", "acquire"],
    how: "Catalog endpoints (Element84, Planetary Computer, GIBS) wired as live sources.",
  },
  {
    owner: "wgcban",
    repo: "ChangeFormer",
    blurb: "Transformer Siamese network for change detection",
    desks: ["change"],
    how: "Inspires before/after swipe + pair workflow; no Siamese weights shipped.",
  },
  {
    owner: "jasonmanesis",
    repo: "Satellite-Imagery-Datasets-Containing-Ships",
    blurb: "Ship detection / seg datasets (radar + optical)",
    desks: ["detect", "catalog"],
    how: "Ship class cards under Detect + Catalog.",
  },
  {
    owner: "kr-stn",
    repo: "awesome-sentinel",
    blurb: "Tools, tutorials, APIs for Copernicus Sentinel",
    desks: ["acquire", "browse"],
    how: "Sentinel acquire recipe + Copernicus Browser pins.",
  },
  {
    owner: "e-sensing",
    repo: "sits",
    blurb: "Satellite image time series in R",
    desks: ["change", "techniques"],
    how: "Time-series pairing language on Change desk.",
  },
  {
    owner: "kbhujbal",
    repo: "GeoIntel-satellite_military_asset_classification_CNN",
    blurb: "SAHI + YOLOv8 military vehicle detection on HR imagery",
    desks: ["detect"],
    how: "Sliding-window / small-object doctrine — resolution gates, no YOLO weights.",
  },
];

export function githubUrl(s: StarSource) {
  return `https://github.com/${s.owner}/${s.repo}`;
}

export const ORBIT_DESKS: {
  id: OrbitDeskId;
  label: string;
  tag: string;
  summary: string;
}[] = [
  {
    id: "browse",
    label: "Browse",
    tag: "Worldview · STAC",
    summary: "Global layers (GIBS) and Sentinel-2 STAC scenes at a pin.",
  },
  {
    id: "locate",
    label: "Locate",
    tag: "geo-sleuth",
    summary: "Paste a claim, pin the place, open imagery, tick the pad checklist.",
  },
  {
    id: "indices",
    label: "Indices",
    tag: "spectral",
    summary: "NDVI, NDWI, NBR, NDBI — formulas, bands, when to trust them.",
  },
  {
    id: "change",
    label: "Change",
    tag: "ChangeFormer · sits",
    summary: "Before/after pair workflow and honest classical Δ scoring limits.",
  },
  {
    id: "detect",
    label: "Detect",
    tag: "robosat · ships · GeoIntel",
    summary: "Segmentation classes and small-object doctrine without shipping weights.",
  },
  {
    id: "catalog",
    label: "Catalog",
    tag: "datasets · opengeos",
    summary: "Training datasets and open EO endpoints from the star list.",
  },
  {
    id: "techniques",
    label: "Techniques",
    tag: "DL playbook",
    summary: "What the techniques repo teaches vs what this client actually runs.",
  },
  {
    id: "acquire",
    label: "Acquire",
    tag: "Sentinel · felicette",
    summary: "How to pull a scene: STAC, Copernicus, EO Browser, LandViewer.",
  },
];
