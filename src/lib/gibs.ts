/** NASA GIBS WMTS — Worldview-style browse layers (no API key). */

export interface GibsLayer {
  id: string;
  title: string;
  product: string;
  /** YYYY-MM-DD or "latest" via time=default pattern */
  period: "daily" | "composite";
  format: "jpg" | "png";
  matrix: "250m" | "500m" | "1km" | "2km";
  note: string;
}

export const GIBS_LAYERS: GibsLayer[] = [
  {
    id: "modis_terra_correct",
    title: "MODIS Terra Corrected Reflectance",
    product: "MODIS_Terra_CorrectedReflectance_TrueColor",
    period: "daily",
    format: "jpg",
    matrix: "250m",
    note: "Daily true color — Worldview default look.",
  },
  {
    id: "modis_aqua_correct",
    title: "MODIS Aqua Corrected Reflectance",
    product: "MODIS_Aqua_CorrectedReflectance_TrueColor",
    period: "daily",
    format: "jpg",
    matrix: "250m",
    note: "Afternoon pass; fills Terra gaps.",
  },
  {
    id: "viirs_snpp",
    title: "VIIRS SNPP Corrected Reflectance",
    product: "VIIRS_SNPP_CorrectedReflectance_TrueColor",
    period: "daily",
    format: "jpg",
    matrix: "250m",
    note: "Sharper daily true color when available.",
  },
  {
    id: "viirs_fires",
    title: "VIIRS SNPP Fires & Thermal Anomalies",
    product: "VIIRS_SNPP_Thermal_Anomalies_375m_Night",
    period: "daily",
    format: "png",
    matrix: "1km",
    note: "Thermal markers — not a strike map.",
  },
  {
    id: "blue_marble",
    title: "Blue Marble Next Generation",
    product: "BlueMarble_NextGeneration",
    period: "composite",
    format: "jpg",
    matrix: "500m",
    note: "Cloud-free backdrop for orientation.",
  },
];

const MATRIX: Record<GibsLayer["matrix"], string> = {
  "250m": "GoogleMapsCompatible_Level9",
  "500m": "GoogleMapsCompatible_Level8",
  "1km": "GoogleMapsCompatible_Level6",
  "2km": "GoogleMapsCompatible_Level6",
};

/** Daily GIBS products lag a few days — clamp so Browse is never a blank 404 sea. */
export function gibsSafeDate(date: string, lagDays = 8): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return gibsSafeDate(new Date().toISOString().slice(0, 10), lagDays);
  const picked = Date.parse(`${date}T12:00:00Z`);
  const max = Date.now() - lagDays * 86400000;
  const t = Number.isFinite(picked) ? Math.min(picked, max) : max;
  return new Date(t).toISOString().slice(0, 10);
}

/** WebMercator tile URL for GIBS (EPSG:3857). */
export function gibsTileUrl(layer: GibsLayer, date: string) {
  const time = layer.period === "composite" ? "default" : gibsSafeDate(date);
  return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer.product}/default/${time}/${MATRIX[layer.matrix]}/{z}/{y}/{x}.${layer.format}`;
}

export function worldviewUrl(lat: number, lon: number, date: string, zoom = 7) {
  const z = Math.max(3, Math.min(12, Math.round(zoom)));
  return `https://worldview.earthdata.nasa.gov/?v=${lon - 8},${lat - 5},${lon + 8},${lat + 5}&l=MODIS_Terra_CorrectedReflectance_TrueColor,Coastlines_15m&t=${date}T00:00:00Z&z=${z}`;
}
