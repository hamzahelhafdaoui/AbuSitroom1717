/**
 * Curated high-priority watchlist from the Sudan OSINT pipeline guide.
 * Coordinates verified once and kept fixed. Observation / documentation only.
 */

export type WatchKind = "airport" | "airfield" | "logistics" | "base" | "camp";

export interface WatchSite {
  id: string;
  name: string;
  aliases: string[];
  state: string;
  kind: WatchKind;
  /** 1 = always sweep, 2 = routine, 3 = secondary corridor */
  priority: 1 | 2 | 3;
  lat: number;
  lon: number;
  /** Default crop half-width in metres */
  halfSizeM: number;
}

export const SUDAN_REGION = {
  west: 21.5,
  south: 3.0,
  east: 39.5,
  north: 23.5,
} as const;

/** Savanna burn belt — dry-season bush fire noise (guide §6.3). */
export const SAVANNA_BURN_LAT = { min: 9, max: 11 } as const;

export const SUDAN_WATCHLIST: WatchSite[] = [
  {
    id: "nyala-airport",
    name: "Nyala Airport",
    aliases: ["نيالا", "nyala air base", "nyala airport", "nyala"],
    state: "South Darfur",
    kind: "airport",
    priority: 1,
    lat: 12.0536,
    lon: 24.9562,
    halfSizeM: 3000,
  },
  {
    id: "el-fasher-airport",
    name: "El Fasher Airport",
    aliases: ["الفاشر", "el fasher airport", "al fashir", "el fasher", "fasher"],
    state: "North Darfur",
    kind: "airport",
    priority: 1,
    lat: 13.6147,
    lon: 25.3247,
    halfSizeM: 3000,
  },
  {
    id: "el-obeid-airport",
    name: "El Obeid Airport",
    aliases: ["الأبيض", "el obeid airport", "el-obeid", "obeid", "al ubayyid"],
    state: "North Kordofan",
    kind: "airport",
    priority: 1,
    lat: 13.1532,
    lon: 30.2327,
    halfSizeM: 3000,
  },
  {
    id: "khartoum-airport",
    name: "Khartoum International Airport",
    aliases: ["مطار الخرطوم", "khartoum airport", "khartoum international", "khartoum"],
    state: "Khartoum",
    kind: "airport",
    priority: 1,
    lat: 15.5895,
    lon: 32.5532,
    halfSizeM: 4000,
  },
  {
    id: "port-sudan-airport",
    name: "Port Sudan Airport",
    aliases: ["بورتسودان", "port sudan airport", "port sudan"],
    state: "Red Sea",
    kind: "airport",
    priority: 2,
    lat: 19.4336,
    lon: 37.2341,
    halfSizeM: 3000,
  },
  {
    id: "ed-damazin-airport",
    name: "Ed Damazin Airport",
    aliases: ["الدمازين", "ed damazin", "damazin"],
    state: "Blue Nile",
    kind: "airport",
    priority: 2,
    lat: 11.7859,
    lon: 34.3366,
    halfSizeM: 3000,
  },
  {
    id: "el-geneina-airport",
    name: "El Geneina Airport",
    aliases: ["الجنينة", "el geneina", "geneina", "ag geneina"],
    state: "West Darfur",
    kind: "airport",
    priority: 2,
    lat: 13.4817,
    lon: 22.4672,
    halfSizeM: 3000,
  },
  {
    id: "kufra-area",
    name: "Kufra area (Libya)",
    aliases: ["الكفرة", "kufra", "al kufrah"],
    state: "Libya",
    kind: "logistics",
    priority: 2,
    lat: 24.1789,
    lon: 23.3139,
    halfSizeM: 5000,
  },
  {
    id: "amdjarass-airfield",
    name: "Amdjarass airfield (Chad)",
    aliases: ["أم جرس", "amdjarass", "am djarass"],
    state: "Chad",
    kind: "airfield",
    priority: 2,
    lat: 16.0667,
    lon: 22.8333,
    halfSizeM: 3000,
  },
  {
    id: "abeche-airport",
    name: "Abeche Airport (Chad)",
    aliases: ["أبشي", "abeche", "abéché"],
    state: "Chad",
    kind: "airport",
    priority: 2,
    lat: 13.847,
    lon: 20.8443,
    halfSizeM: 3000,
  },
  {
    id: "bahir-dar-airport",
    name: "Bahir Dar Airport (Ethiopia)",
    aliases: ["bahir dar", "bahirdar"],
    state: "Ethiopia",
    kind: "airport",
    priority: 3,
    lat: 11.6081,
    lon: 37.3216,
    halfSizeM: 3000,
  },
  {
    id: "gondar-airport",
    name: "Gondar Airport (Ethiopia)",
    aliases: ["gondar", "gonder"],
    state: "Ethiopia",
    kind: "airport",
    priority: 3,
    lat: 12.5195,
    lon: 37.4341,
    halfSizeM: 3000,
  },
  {
    id: "assosa-airport",
    name: "Assosa Airport (Ethiopia)",
    aliases: ["assosa", "asosa"],
    state: "Ethiopia",
    kind: "airport",
    priority: 3,
    lat: 10.0186,
    lon: 34.586,
    halfSizeM: 3000,
  },
  {
    id: "nekemte-airport",
    name: "Nekemte Airport (Ethiopia)",
    aliases: ["nekemte"],
    state: "Ethiopia",
    kind: "airport",
    priority: 3,
    lat: 9.05,
    lon: 36.55,
    halfSizeM: 3000,
  },
  {
    id: "bosaso",
    name: "Bosaso (Somalia)",
    aliases: ["بوصاصو", "bosaso", "boosaaso"],
    state: "Somalia",
    kind: "logistics",
    priority: 3,
    lat: 11.2753,
    lon: 49.1492,
    halfSizeM: 4000,
  },
];

export function matchWatchlist(text: string): WatchSite[] {
  const hay = text.toLowerCase();
  const hits: WatchSite[] = [];
  for (const site of SUDAN_WATCHLIST) {
    if (site.aliases.some((a) => hay.includes(a.toLowerCase())) || hay.includes(site.name.toLowerCase())) {
      hits.push(site);
    }
  }
  return hits.sort((a, b) => a.priority - b.priority);
}

export function siteById(id: string): WatchSite | undefined {
  return SUDAN_WATCHLIST.find((s) => s.id === id);
}

export function routineSweepSites(maxPriority: 1 | 2 | 3 = 2): WatchSite[] {
  return SUDAN_WATCHLIST.filter((s) => s.priority <= maxPriority);
}
