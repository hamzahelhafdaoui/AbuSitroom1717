import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { guardCostly } from "@/lib/server-guard";
import { SUDAN_WATCHLIST, matchWatchlist, routineSweepSites } from "@/data/sudan-watchlist";
import { dayISO } from "./geo.ts";
import { fetchFirmsIncremental, type FirmsHotspot } from "./firms.ts";
import { createQueueItem } from "./queue.ts";
import { processQueueItem, scanPinPipeline } from "./process.ts";
import type {
  EventType,
  FirmsCursor,
  PendingImageryItem,
  ProcessResult,
  SiteCooldown,
} from "./types.ts";

function guessEventType(text: string): EventType {
  if (/strike|bombed|drone|قصف|غارة|airstrike/i.test(text)) return "strike";
  if (/cargo|il-76|c-130|aircraft|طائرة شحن/i.test(text)) return "cargo_flight";
  if (/road|graded|track/i.test(text)) return "road";
  if (/camp|tent|compound|berm|pad/i.test(text)) return "camp";
  if (/burn|fire|smoke/i.test(text)) return "burn";
  return "other";
}

export const runPipelineScan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((data: {
    lat: number;
    lon: number;
    eventDate: string;
    halfSizeM?: number;
    leadText?: string;
    eventType?: EventType;
  }) => {
    if (!Number.isFinite(data.lat) || !Number.isFinite(data.lon)) throw new Error("Invalid pin");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate)) throw new Error("eventDate YYYY-MM-DD");
    return data;
  })
  .handler(async ({ data }): Promise<ProcessResult> => {
    guardCostly("pipeline-scan", 3, 60_000);
    return scanPinPipeline({
      ...data,
      halfSizeM: data.halfSizeM ?? 3000,
    });
  });

export const processOneQueueItem = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((data: { item: PendingImageryItem; cooldown: SiteCooldown }) => data)
  .handler(async ({ data }) => {
    guardCostly("pipeline-queue", 4, 60_000);
    return processQueueItem(data.item, data.cooldown, AbortSignal.timeout(150000));
  });

export const fetchFirmsLeads = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((data: { cursor: FirmsCursor }) => data)
  .handler(async ({ data }): Promise<{ hotspots: FirmsHotspot[]; cursor: FirmsCursor }> => {
    guardCostly("firms-leads", 6, 60_000);
    return fetchFirmsIncremental(data.cursor, SUDAN_WATCHLIST);
  });

export const buildLeadsFromClaim = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((data: { text: string; eventDate?: string }) => data)
  .handler(async ({ data }) => {
    const sites = matchWatchlist(data.text);
    const eventDate = data.eventDate || dayISO();
    const eventType = guessEventType(data.text);
    const items = sites.map((s) =>
      createQueueItem({
        siteId: s.id,
        siteName: `${s.name}, ${s.state}`,
        lat: s.lat,
        lon: s.lon,
        halfSizeM: s.halfSizeM,
        eventType,
        eventDate,
        lead: {
          source: "claim",
          textExcerpt: data.text.slice(0, 280),
          reportedAt: new Date().toISOString(),
        },
      }),
    );
    return { items, sites };
  });

export const buildRoutineSweep = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const eventDate = dayISO();
    return routineSweepSites(2).map((s) =>
      createQueueItem({
        siteId: s.id,
        siteName: `${s.name}, ${s.state}`,
        lat: s.lat,
        lon: s.lon,
        halfSizeM: s.halfSizeM,
        eventType: "other",
        eventDate,
        lead: {
          source: "routine",
          textExcerpt: `Routine watchlist sweep · ${s.name}`,
          reportedAt: new Date().toISOString(),
        },
      }),
    );
  });

export type PipelineScanResult = ProcessResult;
