/**
 * Sahel Record — Sweep 06 Dec 2026. Public data, civilian documentation.
 * Source of truth: sweep-2026-12-06.json (GeoJSON + sweep metadata).
 * Positions are approximate (see coord_precision on each record). FIRMS detections are not attribution.
 */
import raw from "@/data/sweep-2026-12-06.json";

export type SweepIndicator = "thermal_anomaly" | "humanitarian_corroboration" | "airframe" | "morphology";

export interface SweepRecord {
  id: string;
  short: string;
  title: string;
  region: string;
  lon: number;
  lat: number;
  first_seen: string;
  first_seen_note: string;
  indicator_types: SweepIndicator[];
  confidence: 1 | 2 | 3 | 4 | 5;
  coord_precision: string;
  coord_note: string;
  summary: string;
  sources_note: string;
  status: string;
  /** Icon sprite id used on the map. */
  icon: "sweep-thermal" | "sweep-human" | "sweep-human-morph" | "sweep-thermal-air";
}

export interface SweepNegative {
  id: string;
  text: string;
  place?: string;
}

export const INDICATOR_LABEL: Record<SweepIndicator, string> = {
  thermal_anomaly: "Thermal anomaly",
  humanitarian_corroboration: "Humanitarian corroboration",
  airframe: "Airframe (reported)",
  morphology: "Morphology / damage",
};

function iconFor(t: SweepIndicator[]): SweepRecord["icon"] {
  if (t.includes("thermal_anomaly") && t.includes("airframe")) return "sweep-thermal-air";
  if (t.includes("thermal_anomaly")) return "sweep-thermal";
  if (t.includes("morphology")) return "sweep-human-morph";
  return "sweep-human";
}

export const SWEEP_META = raw.sweep as {
  date: string;
  title: string;
  sources_note: string;
  scope: string;
  confidence_rubric: Record<string, string>;
};

export const SWEEP_NEGATIVES: SweepNegative[] = (raw.sweep.negative_results as SweepNegative[]).map((n) => ({
  id: n.id,
  text: n.text,
  place: n.place,
}));

export const SWEEP: SweepRecord[] = raw.features.map((f) => {
  const p = f.properties as unknown as Omit<SweepRecord, "lon" | "lat" | "short" | "icon">;
  const [lon, lat] = f.geometry.coordinates as [number, number];
  return { ...p, lon, lat, short: p.id.replace("SR-2026-1206-", ""), icon: iconFor(p.indicator_types) };
});

export function sweepFc() {
  return {
    type: "FeatureCollection" as const,
    features: SWEEP.map((r) => ({
      type: "Feature" as const,
      geometry: { type: "Point" as const, coordinates: [r.lon, r.lat] },
      properties: {
        id: r.id,
        short: r.short,
        title: r.title,
        region: r.region,
        first_seen: r.first_seen,
        first_seen_note: r.first_seen_note,
        indicators: r.indicator_types.map((t) => INDICATOR_LABEL[t]).join(" · "),
        confidence: r.confidence,
        coord_precision: r.coord_precision,
        coord_note: r.coord_note,
        summary: r.summary,
        status: r.status,
        sources_note: r.sources_note,
        icon: r.icon,
        pos: `${r.lat.toFixed(3)}°N ${r.lon.toFixed(3)}°E`,
      },
    })),
  };
}

/** Faint "no new finding" ticks for in-frame places (approximate locality centroids). */
export function sweepNegFc() {
  return {
    type: "FeatureCollection" as const,
    features: (raw.sweep.negative_results as Array<{ lon?: number; lat?: number; place?: string; text: string }>)
      .filter((n) => typeof n.lon === "number" && typeof n.lat === "number")
      .map((n) => ({
        type: "Feature" as const,
        geometry: { type: "Point" as const, coordinates: [n.lon as number, n.lat as number] },
        properties: { name: n.place ?? "", text: n.text },
      })),
  };
}
