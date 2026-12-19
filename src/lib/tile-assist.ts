import { createServerFn } from "@tanstack/react-start";
import { DETECT_KLASS, type DetectHit } from "@/lib/imagery-detect";
import { haversineKm } from "@/lib/geo";
import { GAZETTEER, SEED_REPORTS, imageryLinks, type OsintReport } from "@/lib/osint";
import { RSF_WATCH } from "@/data/rsf-watch";
import type { GdeltEvent, NewsFeed, ThermalEvent } from "@/lib/types";

const RADIUS_KM = 40;

export interface NearbyFirm {
  id: string;
  lat: number;
  lon: number;
  frp: number;
  klass: string;
  acq: string;
  km: number;
}

export interface NearbyHeadline {
  id: string;
  title: string;
  source: string;
  url: string;
  date: string | null;
  why: "place" | "keyword" | "geo";
  km?: number;
}

export interface NearbyReport {
  id: string;
  title: string;
  place: string;
  date: string;
  sourceLabel: string;
  sourceUrl?: string;
  km: number;
  kind: "archive" | "rsf-watch" | "gdelt";
}

export interface TileAreaPack {
  placeLabel: string;
  firms: NearbyFirm[];
  headlines: NearbyHeadline[];
  reports: NearbyReport[];
  links: { label: string; href: string }[];
}

export interface PlaceGuess {
  name: string;
  lat: number;
  lon: number;
  precise: boolean;
  why: string;
}

/** Pull place names from a pasted social/news claim using the theater gazetteer. */
export function guessPlacesFromClaim(text: string): PlaceGuess[] {
  const hay = text.toLowerCase();
  const out: (PlaceGuess & { idx: number })[] = [];
  const seen = new Set<string>();
  for (const g of GAZETTEER) {
    const keys = [g.name, ...g.aliases].map((a) => a.toLowerCase());
    let bestIdx = -1;
    let bestKey = "";
    for (const k of keys) {
      if (k.length < 3) continue;
      // word-ish match so "Nyala" hits but not random substrings of short tokens
      const re = new RegExp(`(?:^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:[^a-z0-9]|$)`, "i");
      const m = re.exec(hay);
      if (!m || m.index == null) continue;
      if (bestIdx < 0 || m.index < bestIdx) {
        bestIdx = m.index;
        bestKey = k;
      }
    }
    if (bestIdx < 0) continue;
    const id = g.name.toLowerCase();
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      name: g.name,
      lat: g.lat,
      lon: g.lon,
      precise: g.precise,
      why: `Matched “${bestKey}” in the claim`,
      idx: bestIdx,
    });
  }
  // First mention in the paste wins; precise ties break earlier mentions
  return out
    .sort((a, b) => a.idx - b.idx || Number(b.precise) - Number(a.precise))
    .slice(0, 8)
    .map(({ idx: _idx, ...g }) => g);
}

export function placeNear(lat: number, lon: number): string {
  let best: { name: string; km: number } | null = null;
  for (const g of GAZETTEER.filter((x) => x.precise)) {
    const km = haversineKm(lat, lon, g.lat, g.lon);
    if (!best || km < best.km) best = { name: g.name, km };
  }
  if (best && best.km <= 55) return best.name;
  return `${lat.toFixed(3)}°, ${lon.toFixed(3)}°`;
}

function tokensFor(
  hit: { klass: DetectHit["klass"]; title: string; body: string },
  place: string,
): string[] {
  const bits = [
    place,
    hit.title,
    hit.body,
    DETECT_KLASS[hit.klass]?.label ?? hit.klass,
    hit.klass.replace(/_/g, " "),
  ]
    .join(" ")
    .toLowerCase();
  const raw = bits.match(/[a-z]{3,}/g) ?? [];
  const stop = new Set([
    "the", "and", "for", "with", "from", "that", "this", "near", "possible",
    "observation", "morphology", "activity", "cluster", "objects", "unresolved",
    "sudan", "south", "north", "west", "east",
  ]);
  return [...new Set(raw.filter((t) => !stop.has(t)))].slice(0, 14);
}

/** Gather FIRMS + news + archive near a point — for "can this claim be confirmed?" */
export function packTileArea(opts: {
  hit: { lat: number; lon: number; title?: string; body?: string; klass?: DetectHit["klass"]; explain?: string };
  firms: ThermalEvent[];
  news: NewsFeed | null;
  customReports?: OsintReport[];
  gdelt?: GdeltEvent[];
  /** Scene date for Worldview / dated browse deep links */
  date?: string;
}): TileAreaPack {
  const { hit, firms, news } = opts;
  const placeLabel = placeNear(hit.lat, hit.lon);
  const toks = tokensFor(
    {
      klass: hit.klass ?? "unresolved_objects",
      title: hit.title ?? placeLabel,
      body: hit.body ?? "",
    },
    placeLabel,
  );

  const firmRows: NearbyFirm[] = firms
    .map((f) => ({
      id: f.id,
      lat: f.lat,
      lon: f.lon,
      frp: f.frp,
      klass: f.klass,
      acq: `${f.acqDate} ${f.acqTime}`,
      km: haversineKm(hit.lat, hit.lon, f.lat, f.lon),
    }))
    .filter((f) => f.km <= RADIUS_KM)
    .sort((a, b) => b.frp - a.frp)
    .slice(0, 12);

  const headlines: NearbyHeadline[] = [];
  const seen = new Set<string>();
  for (const pt of news?.points ?? []) {
    const km = haversineKm(hit.lat, hit.lon, pt.lat, pt.lon);
    if (km > RADIUS_KM) continue;
    for (const a of pt.articles.slice(0, 3)) {
      const id = a.url || a.title;
      if (seen.has(id)) continue;
      seen.add(id);
      headlines.push({ id, title: a.title, source: pt.name, url: a.url, date: null, why: "geo", km });
    }
  }
  for (const it of news?.items ?? []) {
    const hay = `${it.title} ${it.source}`.toLowerCase();
    if (!toks.some((t) => hay.includes(t))) continue;
    if (seen.has(it.id) || seen.has(it.url)) continue;
    seen.add(it.id);
    headlines.push({
      id: it.id,
      title: it.title,
      source: it.source,
      url: it.url,
      date: it.date,
      why: "keyword",
    });
  }

  const reports: NearbyReport[] = [];
  for (const r of [...(opts.customReports ?? []), ...SEED_REPORTS]) {
    const km = haversineKm(hit.lat, hit.lon, r.lat, r.lon);
    if (km > RADIUS_KM) continue;
    reports.push({
      id: r.id,
      title: r.title,
      place: r.place,
      date: r.date,
      sourceLabel: r.sourceLabel,
      sourceUrl: r.sourceUrl,
      km,
      kind: "archive",
    });
  }
  for (const w of RSF_WATCH) {
    const km = haversineKm(hit.lat, hit.lon, w.lat, w.lon);
    if (km > RADIUS_KM) continue;
    reports.push({
      id: w.id,
      title: w.name,
      place: w.name,
      date: w.lastSeen,
      sourceLabel: w.sourceLabel,
      sourceUrl: w.sourceUrl,
      km,
      kind: "rsf-watch",
    });
  }
  for (const g of opts.gdelt ?? []) {
    const km = haversineKm(hit.lat, hit.lon, g.lat, g.lon);
    if (km > RADIUS_KM) continue;
    reports.push({
      id: g.id,
      title: g.name,
      place: g.country || g.name,
      date: g.date.slice(0, 10),
      sourceLabel: g.source || "GDELT",
      km,
      kind: "gdelt",
    });
  }
  reports.sort((a, b) => a.km - b.km);

  return {
    placeLabel,
    firms: firmRows,
    headlines: headlines.slice(0, 14),
    reports: reports.slice(0, 12),
    links: imageryLinks(hit.lat, hit.lon, 14, opts.date),
  };
}

/** Optional: LLM place extract when gazetteer misses — user-triggered only. */
export const extractPlacesAssist = createServerFn({ method: "POST" })
  .validator((input: { text: string }) => input)
  .handler(async ({ data }): Promise<{ ok: boolean; names: string[]; error?: string }> => {
    const local = guessPlacesFromClaim(data.text).map((g) => g.name);
    if (local.length) return { ok: true, names: local };
    // No LLM spend if gazetteer already empty and text is short noise
    if (data.text.trim().length < 24) {
      return { ok: false, names: [], error: "Paste a fuller claim or a place name" };
    }
    return {
      ok: true,
      names: local,
      error: local.length ? undefined : "No gazetteer match — try a place name (Nyala, Gondar, Asosa…)",
    };
  });
