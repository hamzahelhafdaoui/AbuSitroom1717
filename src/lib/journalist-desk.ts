/**
 * Autonomous OSINT-journalist hunt desk.
 * Seeds blank-tile sweeps and fusion leads the way a military-OSINT reporter
 * would work a night: rear pads, desert camps, strike/scrape cues, corridor chains.
 * Observation language only. Not fire-control. HITL required on every auto flag.
 */
import { RSF_WATCH, type RsfWatchSite } from "@/data/rsf-watch";
import type { HuntId } from "@/lib/hunt";
import { nearest } from "@/lib/geo";

export type DeskMode = "urban" | "desert" | "bda";

export interface DeskSector {
  id: string;
  name: string;
  west: number;
  south: number;
  east: number;
  north: number;
  /** Degrees between sample cells. Tighter = denser hunt. */
  step: number;
  mode: DeskMode;
  /** Higher = sampled more often in the rotating cycle. */
  weight: number;
  /** Corridor tags for HITL context — not ownership. */
  tags: HuntId[];
}

/**
 * Priority AOIs a Sudan-corridor desk actually works.
 * Includes Ethiopia (Blue Nile approach), SE Libya / Kufra, Chad border,
 * Darfur, Kordofan, and known BDA theaters.
 */
export const DESK_SECTORS: DeskSector[] = [
  // —— Strike / BDA theaters (urban scrape + burn) ——
  { id: "khartoum-bda", name: "Khartoum / Omdurman BDA", west: 32.2, south: 15.35, east: 32.75, north: 15.85, step: 0.08, mode: "bda", weight: 5, tags: ["bda", "saf"] },
  { id: "fasher-bda", name: "El Fasher BDA ring", west: 25.15, south: 13.45, east: 25.55, north: 13.8, step: 0.07, mode: "bda", weight: 5, tags: ["bda", "rsf", "camp"] },
  { id: "nyala-bda", name: "Nyala BDA / apron", west: 24.85, south: 11.95, east: 25.15, north: 12.2, step: 0.06, mode: "bda", weight: 5, tags: ["bda", "rsf", "air"] },
  { id: "geneina-bda", name: "Geneina scrape ring", west: 22.3, south: 13.35, east: 22.6, north: 13.6, step: 0.07, mode: "bda", weight: 4, tags: ["bda", "rsf"] },
  { id: "wad-madani-bda", name: "Wad Madani belt", west: 33.35, south: 14.25, east: 33.65, north: 14.55, step: 0.08, mode: "bda", weight: 3, tags: ["bda"] },

  // —— RSF rear / published camps (Libya) ——
  { id: "se-libya-camp", name: "SE Libya published camp box", west: 22.5, south: 21.9, east: 23.6, north: 22.8, step: 0.09, mode: "desert", weight: 6, tags: ["camp", "rsf", "chain", "veh"] },
  { id: "kufra-apron", name: "Kufra / Al Jawf apron", west: 23.05, south: 23.95, east: 23.55, north: 24.4, step: 0.08, mode: "desert", weight: 5, tags: ["air", "cargo", "chain", "fx"] },
  { id: "kufra-south", name: "Kufra→Darfur tracks", west: 22.6, south: 21.2, east: 24.5, north: 23.9, step: 0.22, mode: "desert", weight: 4, tags: ["track", "chain", "rsf"] },
  { id: "subul-salam", name: "Subul al-Salam approaches", west: 23.05, south: 24.0, east: 23.5, north: 24.4, step: 0.08, mode: "desert", weight: 4, tags: ["pad", "veh", "chain"] },

  // —— Ethiopia / Blue Nile approach ——
  { id: "asosa-apron", name: "Asosa apron / IL-76 watch", west: 34.4, south: 9.85, east: 34.75, north: 10.2, step: 0.07, mode: "desert", weight: 6, tags: ["air", "cargo", "chain", "irreg"] },
  { id: "asosa-outskirts", name: "Asosa outskirts compounds", west: 34.35, south: 9.9, east: 34.8, north: 10.35, step: 0.08, mode: "desert", weight: 5, tags: ["camp", "veh", "irreg", "pad"] },
  { id: "menge-corridor", name: "Menge / Kurmuk approaches", west: 34.4, south: 10.3, east: 35.0, north: 10.9, step: 0.1, mode: "desert", weight: 5, tags: ["pad", "irreg", "chain", "xing"] },
  { id: "kurmuk-town", name: "Kurmuk unofficial-compound hunt", west: 34.15, south: 10.4, east: 34.45, north: 10.7, step: 0.06, mode: "desert", weight: 6, tags: ["irreg", "pad", "xing", "chain", "veh"] },
  { id: "blue-nile", name: "Blue Nile / Kurmuk Sudan side", west: 33.9, south: 10.2, east: 34.5, north: 11.0, step: 0.09, mode: "desert", weight: 5, tags: ["rsf", "pad", "camp", "xing"] },
  { id: "bahir-dar", name: "Bahir Dar shelter belt", west: 37.25, south: 11.45, east: 37.55, north: 11.75, step: 0.08, mode: "urban", weight: 3, tags: ["camp", "irreg"] },

  // —— Chad border / rear ——
  { id: "adre-amd", name: "Adré–Amdjarass corridor", west: 21.3, south: 13.2, east: 22.75, north: 16.2, step: 0.2, mode: "desert", weight: 4, tags: ["xing", "chain", "fx", "camp"] },
  { id: "amdjarass", name: "Amdjarass strip ring", west: 22.55, south: 15.8, east: 22.95, north: 16.15, step: 0.07, mode: "desert", weight: 4, tags: ["air", "fx", "chain"] },
  { id: "goz-beida", name: "Goz Beida approaches", west: 21.2, south: 12.05, east: 21.7, north: 12.45, step: 0.08, mode: "desert", weight: 3, tags: ["camp", "xing"] },

  // —— Darfur / Kordofan buildup rings ——
  { id: "n-darfur-out", name: "N Darfur wadis / pads", west: 24.2, south: 13.0, east: 26.4, north: 14.6, step: 0.18, mode: "desert", weight: 4, tags: ["rsf", "camp", "veh", "berm"] },
  { id: "s-darfur-out", name: "S Darfur ring", west: 24.0, south: 11.3, east: 25.8, north: 12.6, step: 0.16, mode: "desert", weight: 4, tags: ["rsf", "camp", "veh"] },
  { id: "w-kordofan", name: "W Kordofan tracks", west: 27.0, south: 11.0, east: 30.0, north: 13.4, step: 0.25, mode: "desert", weight: 3, tags: ["rsf", "track", "veh"] },
  { id: "el-obeid", name: "El Obeid / Kordofan hub", west: 29.9, south: 12.9, east: 30.5, north: 13.4, step: 0.09, mode: "urban", weight: 3, tags: ["pad", "cargo", "rsf"] },
  { id: "babanusa", name: "Babanusa approaches", west: 27.9, south: 11.1, east: 28.5, north: 11.55, step: 0.09, mode: "desert", weight: 3, tags: ["rsf", "track", "pad"] },

  // —— Nile / Red Sea logistics ——
  { id: "port-sudan", name: "Port Sudan yards", west: 36.8, south: 19.1, east: 37.4, north: 19.8, step: 0.1, mode: "urban", weight: 3, tags: ["cargo", "sea", "saf"] },
  { id: "dongola", name: "Dongola north pads", west: 30.2, south: 18.75, east: 31.2, north: 19.65, step: 0.14, mode: "desert", weight: 2, tags: ["pad", "saf"] },
  { id: "white-nile", name: "Kosti / Rabak yards", west: 32.3, south: 12.9, east: 32.9, north: 13.5, step: 0.1, mode: "urban", weight: 2, tags: ["camp", "cargo"] },
  { id: "wadi-seidna", name: "Wadi Sayyidna hangars", west: 32.45, south: 15.7, east: 32.65, north: 15.9, step: 0.05, mode: "bda", weight: 4, tags: ["bda", "air", "saf"] },
];

export interface DeskCell {
  lat: number;
  lon: number;
  sector: DeskSector;
}

function cellKey(lat: number, lon: number) {
  return `${lat.toFixed(3)}:${lon.toFixed(3)}`;
}

/** Rotate through priority cells so each DET cycle looks at a fresh slice. */
export function deskSweepCells(
  known: { lat: number; lon: number }[],
  budget = 36,
): DeskCell[] {
  const out: DeskCell[] = [];
  const seen = new Set<string>();
  for (const sector of DESK_SECTORS) {
    for (let lat = sector.south + sector.step / 2; lat < sector.north; lat += sector.step) {
      for (let lon = sector.west + sector.step / 2; lon < sector.east; lon += sector.step) {
        const k = cellKey(lat, lon);
        if (seen.has(k)) continue;
        if (nearest(lat, lon, known, 5)) continue;
        seen.add(k);
        out.push({ lat, lon, sector });
      }
    }
  }
  const slot = Math.floor(Date.now() / 75_000);
  const ranked = out
    .map((c, i) => ({
      c,
      k: (i * 19 + slot * 31) % 1009 - c.sector.weight * 40,
    }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.c);
  return ranked.slice(0, budget);
}

/** Geographic corridor tags for a lat/lon — public-reporting context, not ownership. */
export function corridorTags(lat: number, lon: number): HuntId[] {
  const tags = new Set<HuntId>();
  for (const s of DESK_SECTORS) {
    if (lon >= s.west && lon <= s.east && lat >= s.south && lat <= s.north) {
      for (const t of s.tags) tags.add(t);
    }
  }
  const watch = nearest(lat, lon, RSF_WATCH.map((w) => ({ ...w, lat: w.lat, lon: w.lon })), 35);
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

export function rsfWatchPins(): RsfWatchSite[] {
  return RSF_WATCH;
}

export function inLibya(lat: number, lon: number) {
  return lon >= 9 && lon <= 25.5 && lat >= 19.5 && lat <= 33;
}

export function deskRegionLabel(lat: number, lon: number): string | null {
  // Kurmuk town sits ~34.15–34.45 — keep Ethiopia label for the unofficial-compound hunt.
  if (lon >= 34.1 && lon <= 42.5 && lat >= 8.5 && lat <= 14.9) return "Ethiopia";
  if (lon >= 13.5 && lon <= 24 && lat >= 11 && lat <= 23.5) return "Chad";
  if (inLibya(lat, lon)) return "Libya";
  if (lon >= 21.5 && lon <= 27.5 && lat >= 11 && lat <= 15.5) return "Darfur";
  if (lon >= 27 && lon <= 32 && lat >= 10.5 && lat <= 14.5) return "Kordofan";
  if (lon >= 33.5 && lon <= 35.2 && lat >= 9.8 && lat <= 11.5) return "Blue Nile";
  return null;
}
