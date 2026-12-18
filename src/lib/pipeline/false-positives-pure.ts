/** Pure false-positive rules — no path aliases (safe for node:test). */

export interface TriageContext {
  lat: number;
  lon: number;
  eventType: string;
  leadText: string;
  nearWatchlist: boolean;
  siteKind?: string;
  month: number;
  cuesCount: number;
  geometricHint: boolean;
}

export const SAVANNA_BURN_LAT = { min: 9, max: 11 };

export function rejectFind(category: string, ctx: TriageContext): string | null {
  const burnish = /burn/i.test(category) || ctx.eventType === "burn";
  const drySeason = ctx.month >= 11 || ctx.month <= 4;
  const inSavanna = ctx.lat >= SAVANNA_BURN_LAT.min && ctx.lat <= SAVANNA_BURN_LAT.max;

  if (burnish && drySeason && inSavanna) {
    const military =
      ctx.nearWatchlist &&
      (ctx.siteKind === "airport" ||
        ctx.siteKind === "airfield" ||
        ctx.siteKind === "base" ||
        ctx.siteKind === "camp" ||
        ctx.siteKind === "logistics");
    const reported = /strike|attack|bombed|قصف|غارة|drone|airstrike/i.test(ctx.leadText);
    if (!military && !reported) return "savanna_ag_burn";
  }

  if (!ctx.cuesCount && !/aircraft|apron/i.test(category)) {
    if (!/aircraft/i.test(category) && !ctx.geometricHint) return "no_cue_boxes";
  }

  if (/vegetation|seasonal|farm|quarry|mining/i.test(category) && !ctx.nearWatchlist) {
    return "civilian_only";
  }

  return null;
}
