/** Pure FIRMS helpers — no path aliases (safe for node:test). */

export interface FirmsWatchSite {
  id: string;
  lat: number;
  lon: number;
}

export interface FirmsHotspot {
  sat: "J1" | "J2";
  lat: number;
  lon: number;
  frp: number;
  confidence: string;
  acqDate: string;
  acqTime: string;
  key: string;
  nearSites: string[];
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const h =
    Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function filterFirmsRows(
  rows: Record<string, string>[],
  sat: "J1" | "J2",
  cursorKey: string,
  watchlist: FirmsWatchSite[],
  region: { west: number; south: number; east: number; north: number },
  radiusKm = 5,
  minFrp = 20,
): { newRows: FirmsHotspot[]; latest: string } {
  let latest = cursorKey;
  const out: FirmsHotspot[] = [];
  for (const r of rows) {
    const key = `${r.acq_date}T${(r.acq_time ?? "").padStart(4, "0")}`;
    if (cursorKey && key <= cursorKey) continue;
    if (key > latest) latest = key;
    const lat = Number(r.latitude);
    const lon = Number(r.longitude);
    const frp = Number(r.frp || 0);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    if (lat < region.south || lat > region.north || lon < region.west || lon > region.east) {
      continue;
    }
    if ((r.confidence ?? "").toLowerCase() === "low") continue;
    const near = watchlist.filter((w) => haversineKm(lat, lon, w.lat, w.lon) <= radiusKm);
    if (!near.length && frp < minFrp) continue;
    out.push({
      sat,
      lat,
      lon,
      frp,
      confidence: r.confidence ?? "",
      acqDate: r.acq_date ?? "",
      acqTime: (r.acq_time ?? "").padStart(4, "0"),
      key,
      nearSites: near.map((w) => w.id),
    });
  }
  return { newRows: out, latest };
}

export function clusterHotspots(rows: FirmsHotspot[], km = 1): FirmsHotspot[] {
  const used = new Set<number>();
  const clusters: FirmsHotspot[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (used.has(i)) continue;
    const seed = rows[i]!;
    let lat = seed.lat;
    let lon = seed.lon;
    let frp = seed.frp;
    let n = 1;
    const sites = new Set(seed.nearSites);
    used.add(i);
    for (let j = i + 1; j < rows.length; j++) {
      if (used.has(j)) continue;
      const o = rows[j]!;
      if (o.acqDate !== seed.acqDate || o.acqTime !== seed.acqTime) continue;
      if (haversineKm(seed.lat, seed.lon, o.lat, o.lon) > km) continue;
      used.add(j);
      lat += o.lat;
      lon += o.lon;
      frp = Math.max(frp, o.frp);
      n++;
      o.nearSites.forEach((s) => sites.add(s));
    }
    clusters.push({
      ...seed,
      lat: lat / n,
      lon: lon / n,
      frp,
      nearSites: [...sites],
    });
  }
  return clusters;
}
