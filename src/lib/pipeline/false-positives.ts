import type { WatchSite } from "@/data/sudan-watchlist";
import { haversineKm } from "./geo.ts";
import { rejectFind as rejectFindPure, type TriageContext } from "./false-positives-pure.ts";
import type { EventType, FindCategory } from "./types.ts";

export type { TriageContext };
export { SAVANNA_BURN_LAT } from "./false-positives-pure.ts";

export function rejectFind(
  category: FindCategory | string,
  ctx: TriageContext & { eventType: EventType },
): string | null {
  return rejectFindPure(category, ctx);
}

export function nearAnySite(lat: number, lon: number, sites: WatchSite[], km = 8): WatchSite | null {
  let best: WatchSite | null = null;
  let bestD = Infinity;
  for (const s of sites) {
    const d = haversineKm(lat, lon, s.lat, s.lon);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return bestD <= km ? best : null;
}
