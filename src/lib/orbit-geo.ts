/** Minimal place + imagery helpers for ORBIT — no sitroom feeds. */

export interface Place {
  name: string;
  aliases: string[];
  lat: number;
  lon: number;
  precise: boolean;
}

export const PLACES: Place[] = [
  { name: "Khartoum", aliases: ["khartoum", "omdurman", "bahri"], lat: 15.5007, lon: 32.5599, precise: true },
  { name: "El Fasher", aliases: ["el fasher", "al-fashir", "fasher"], lat: 13.6279, lon: 25.3494, precise: true },
  { name: "Nyala", aliases: ["nyala"], lat: 12.0489, lon: 24.8807, precise: true },
  { name: "Port Sudan", aliases: ["port sudan"], lat: 19.6158, lon: 37.2164, precise: true },
  { name: "Wad Madani", aliases: ["wad madani", "wad medani"], lat: 14.4013, lon: 33.5199, precise: true },
  { name: "Cairo", aliases: ["cairo"], lat: 30.0444, lon: 31.2357, precise: true },
  { name: "Addis Ababa", aliases: ["addis", "addis ababa"], lat: 9.03, lon: 38.74, precise: true },
  { name: "Nairobi", aliases: ["nairobi"], lat: -1.2921, lon: 36.8219, precise: true },
  { name: "Lagos", aliases: ["lagos"], lat: 6.5244, lon: 3.3792, precise: true },
  { name: "Cape Town", aliases: ["cape town"], lat: -33.9249, lon: 18.4241, precise: true },
];

export function geocodePlace(text?: string | null) {
  if (!text) return null;
  const hay = text.toLowerCase();
  let soft: Place | null = null;
  for (const p of PLACES) {
    if (!p.aliases.some((a) => hay.includes(a))) continue;
    if (p.precise) return p;
    if (!soft) soft = p;
  }
  return soft;
}

export function imageryLinks(lat: number, lon: number, zoom = 14, date?: string) {
  const la = lat.toFixed(5);
  const ln = lon.toFixed(5);
  const z = Math.max(8, Math.min(18, Math.round(zoom)));
  const d = 0.08;
  const west = (lon - d).toFixed(5);
  const south = (lat - d).toFixed(5);
  const east = (lon + d).toFixed(5);
  const north = (lat + d).toFixed(5);
  const day = (date || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const wv = 0.55;
  const wvBox = `${(lon - wv).toFixed(4)},${(lat - wv).toFixed(4)},${(lon + wv).toFixed(4)},${(lat + wv).toFixed(4)}`;
  return [
    {
      label: "Copernicus Browser",
      href: `https://browser.dataspace.copernicus.eu/?zoom=${z}&lat=${la}&lng=${ln}&themeId=DEFAULT-THEME&datasetId=S2_L2A_CDAS`,
    },
    {
      label: "NASA Worldview · VIIRS",
      href: `https://worldview.earthdata.nasa.gov/?v=${wvBox}&l=VIIRS_SNPP_CorrectedReflectance_TrueColor,Coastlines_15m&t=${day}-T00%3A00%3A00Z`,
    },
    {
      label: "EO Browser · true color",
      href: `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=1_TRUE_COLOR`,
    },
    {
      label: "EO Browser · SWIR (burn / bare)",
      href: `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=6_SWIR`,
    },
    {
      label: "EO Browser · NDVI",
      href: `https://apps.sentinel-hub.com/eo-browser/?lat=${la}&lng=${ln}&zoom=${z}&themeId=DEFAULT-THEME&datasetId=S2L2A&layerId=3_NDVI`,
    },
    {
      label: "STAC Browser · S2 L2A",
      href: `https://radiantearth.github.io/stac-browser/#/external/earth-search.aws.element84.com/v1/collections/sentinel-2-l2a`,
    },
    {
      label: "Element84 Earth Search (STAC)",
      href: `https://earth-search.aws.element84.com/v1/search?collections=sentinel-2-l2a&bbox=${west},${south},${east},${north}&limit=12`,
    },
    {
      label: "Google Earth",
      href: `https://earth.google.com/web/@${la},${ln},0a,2500d,35y,0h,0t,0r`,
    },
  ];
}

/** Morphology cues for pad confirm — short list that actually guides an eye. */
export const PAD_CONFIRM_CHECKLIST = [
  "Fresh scrape / graded earth vs surrounding tone",
  "Berms, blast walls, or revetments",
  "Parking / apron pattern (dispersed vs clustered)",
  "Access spur or new track into the site",
  "Shadow / height cues consistent with claimed structures",
  "Date the scene — do not treat undated basemap as evidence",
];
