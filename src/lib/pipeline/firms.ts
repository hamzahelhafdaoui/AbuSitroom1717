import { SUDAN_REGION, type WatchSite } from "@/data/sudan-watchlist";
import type { FirmsCursor } from "./types.ts";
import {
  clusterHotspots,
  filterFirmsRows as filterRows,
  type FirmsHotspot,
} from "./firms-pure.ts";

export type { FirmsHotspot };
export { clusterHotspots };

export const FIRMS_FEEDS = {
  J1: "https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Northern_and_Central_Africa_24h.csv",
  J2: "https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_Northern_and_Central_Africa_24h.csv",
} as const;

export function emptyFirmsCursor(): FirmsCursor {
  return { schema: "firms_cursor/v1", J1: "", J2: "" };
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0]!.split(",");
  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h.trim()] = (cols[i] ?? "").trim();
    });
    return row;
  });
}

export function filterFirmsRows(
  rows: Record<string, string>[],
  sat: "J1" | "J2",
  cursorKey: string,
  watchlist: WatchSite[],
  radiusKm = 5,
  minFrp = 20,
) {
  return filterRows(rows, sat, cursorKey, watchlist, SUDAN_REGION, radiusKm, minFrp);
}

export async function fetchFirmsIncremental(
  cursor: FirmsCursor,
  watchlist: WatchSite[],
): Promise<{ hotspots: FirmsHotspot[]; cursor: FirmsCursor }> {
  const next = { ...cursor };
  const all: FirmsHotspot[] = [];
  for (const sat of ["J1", "J2"] as const) {
    const res = await fetch(FIRMS_FEEDS[sat], {
      headers: { "User-Agent": "orbit-sudan-osint/1.0" },
      signal: AbortSignal.timeout(90000),
    });
    if (!res.ok) continue;
    const text = await res.text();
    const { newRows, latest } = filterFirmsRows(parseCsv(text), sat, cursor[sat] || "", watchlist);
    next[sat] = latest || cursor[sat];
    all.push(...newRows);
  }
  return { hotspots: clusterHotspots(all), cursor: next };
}
