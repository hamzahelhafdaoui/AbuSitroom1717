const STAC = "https://earth-search.aws.element84.com/v1/search";
const ITEM = "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items";

export const BAND_ASSETS = ["blue", "green", "red", "nir08", "swir22", "scl"] as const;
export type BandAsset = (typeof BAND_ASSETS)[number];

export interface StacScene {
  id: string;
  datetime: string;
  date: string;
  cloud: number;
  tile: string;
  epsg: number;
  assets: Partial<Record<BandAsset, string>>;
}

function assetAllowed(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "sentinel-cogs.s3.us-west-2.amazonaws.com";
  } catch {
    return false;
  }
}

export function mapFeature(f: any): StacScene | null {
  if (!f?.id || !f.properties) return null;
  const assets: StacScene["assets"] = {};
  for (const k of BAND_ASSETS) {
    const href = f.assets?.[k]?.href;
    if (href && assetAllowed(href)) assets[k] = href;
  }
  if (!assets.red || !assets.green || !assets.blue || !assets.scl) return null;
  const epsg = f.properties["proj:epsg"];
  if (!Number.isInteger(epsg)) return null;
  const datetime = f.properties.datetime as string;
  return {
    id: f.id,
    datetime,
    date: datetime.slice(0, 10),
    cloud: f.properties["eo:cloud_cover"] ?? 100,
    tile: f.properties["grid:code"] ?? "",
    epsg,
    assets,
  };
}

/** POST search with pagination via links[rel=next]. */
export async function searchScenes(
  lon: number,
  lat: number,
  startISO: string,
  endISO: string,
  maxCloud = 70,
  signal?: AbortSignal,
): Promise<StacScene[]> {
  const body: Record<string, unknown> = {
    collections: ["sentinel-2-l2a"],
    intersects: { type: "Point", coordinates: [lon, lat] },
    datetime: `${startISO}/${endISO}`,
    query: { "eo:cloud_cover": { lt: maxCloud } },
    sortby: [{ field: "properties.datetime", direction: "desc" }],
    limit: 50,
  };
  const items: StacScene[] = [];
  let url = STAC;
  let payload: Record<string, unknown> = body;
  for (;;) {
    const res: Response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
    if (!res.ok) throw new Error(`STAC HTTP ${res.status}`);
    const page = (await res.json()) as {
      features?: unknown[];
      links?: { rel: string; href: string; body?: Record<string, unknown> }[];
    };
    for (const f of page.features ?? []) {
      const s = mapFeature(f);
      if (s) items.push(s);
    }
    const nextLink = (page.links ?? []).find((l) => l.rel === "next");
    if (!nextLink) break;
    url = nextLink.href;
    payload = nextLink.body ?? payload;
  }
  return items;
}

export async function fetchItem(sceneId: string, signal?: AbortSignal): Promise<StacScene> {
  const res = await fetch(`${ITEM}/${encodeURIComponent(sceneId)}`, { signal });
  if (!res.ok) throw new Error(`STAC item HTTP ${res.status}`);
  const f = await res.json();
  const s = mapFeature(f);
  if (!s) throw new Error(`Scene ${sceneId} missing required band assets`);
  return s;
}

/** Before = latest on/before event; after = first after event. Prefer shared tile. */
export function pickBeforeAfter(
  scenes: StacScene[],
  eventDate: string,
): { before: StacScene | null; after: StacScene | null } {
  const sorted = [...scenes].sort((a, b) => a.datetime.localeCompare(b.datetime));
  const beforeCands = sorted.filter((s) => s.date <= eventDate);
  const afterCands = sorted.filter((s) => s.date > eventDate);
  const before = beforeCands.length ? beforeCands[beforeCands.length - 1]! : null;
  let after: StacScene | null = null;
  if (before) {
    after = afterCands.find((s) => s.tile === before.tile && s.epsg === before.epsg) ?? null;
  }
  if (!after) after = afterCands[0] ?? null;
  return { before, after };
}

/** History strip dates: ~12mo earlier, intermediate, etc. */
export function pickHistory(
  scenes: StacScene[],
  before: StacScene,
  after: StacScene,
  limit = 2,
): StacScene[] {
  const tile = after.tile || before.tile;
  const pool = scenes
    .filter((s) => s.id !== before.id && s.id !== after.id)
    .filter((s) => !tile || s.tile === tile)
    .sort((a, b) => a.datetime.localeCompare(b.datetime));
  const yearAgo = Date.parse(after.date + "T12:00:00Z") - 365 * 86400000;
  const older = pool.filter((s) => Date.parse(s.date + "T12:00:00Z") <= yearAgo);
  const mid = pool.filter(
    (s) => s.date > before.date && s.date < after.date,
  );
  const out: StacScene[] = [];
  if (older.length) out.push(older[older.length - 1]!);
  if (mid.length) out.push(mid[Math.floor(mid.length / 2)]!);
  return out.slice(0, limit);
}
