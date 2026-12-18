import { addDaysISO, dayISO, randomId } from "./geo.ts";
import type {
  EventType,
  LeadRef,
  PendingImageryItem,
  QueueStatus,
  SeenPosts,
  SiteCooldown,
} from "./types.ts";

const COOLDOWN_DAYS = 7;

export function expireDaysFor(eventType: EventType): number {
  if (eventType === "cargo_flight") return 14;
  return 30;
}

export function makeLeadKey(lead: LeadRef): string {
  if (lead.postId) return `${lead.source}:${lead.postId}`;
  if (lead.sourceUrl) return `${lead.source}:${lead.sourceUrl}`;
  return `${lead.source}:${lead.textExcerpt.slice(0, 80)}`;
}

export function createQueueItem(input: {
  siteId: string;
  siteName: string;
  lat: number;
  lon: number;
  halfSizeM?: number;
  eventType: EventType;
  eventDate: string;
  lead: LeadRef;
}): PendingImageryItem {
  const now = new Date().toISOString();
  const exp = addDaysISO(input.eventDate, expireDaysFor(input.eventType));
  return {
    id: `pi_${input.eventDate}_${input.siteId}_${randomId("").slice(1)}`,
    siteId: input.siteId,
    siteName: input.siteName,
    lat: input.lat,
    lon: input.lon,
    halfSizeM: input.halfSizeM ?? 3000,
    eventType: input.eventType,
    eventDate: input.eventDate,
    lead: input.lead,
    beforeSceneId: null,
    beforeSceneDate: null,
    latestCheckedSceneId: null,
    latestCheckedSceneDate: null,
    clearAfterPasses: 0,
    attempts: 0,
    status: "queued",
    nextCheckAt: now,
    expiresAt: `${exp}T00:00:00Z`,
    createdAt: now,
    updatedAt: now,
    notes: "",
  };
}

/** Merge same site ±2 days; mark seen posts. Returns null if duplicate/suppressed. */
export function enqueueLead(
  items: PendingImageryItem[],
  seen: SeenPosts,
  cooldown: SiteCooldown,
  draft: PendingImageryItem,
  now = new Date(),
): { items: PendingImageryItem[]; seen: SeenPosts; item: PendingImageryItem | null; reason: string } {
  const key = makeLeadKey(draft.lead);
  if (seen.posts[key]) {
    return { items, seen, item: null, reason: "already_seen_post" };
  }
  const nextSeen: SeenPosts = {
    schema: "seen_posts/v1",
    posts: { ...seen.posts, [key]: now.toISOString() },
  };

  const eventMs = Date.parse(draft.eventDate + "T12:00:00Z");
  const existing = items.find((it) => {
    if (it.siteId !== draft.siteId) return false;
    if (["confirmed", "expired", "superseded"].includes(it.status)) return false;
    const d = Math.abs(Date.parse(it.eventDate + "T12:00:00Z") - eventMs);
    return d <= 2 * 86400000;
  });
  if (existing) {
    const merged: PendingImageryItem = {
      ...existing,
      extraLeads: [...(existing.extraLeads ?? []), draft.lead],
      updatedAt: now.toISOString(),
      notes: existing.notes || "merged duplicate lead",
    };
    return {
      items: items.map((it) => (it.id === existing.id ? merged : it)),
      seen: nextSeen,
      item: merged,
      reason: "merged",
    };
  }

  const cd = cooldown.sites[draft.siteId];
  if (cd && Date.parse(cd.cooldownUntil) > now.getTime()) {
    // Still queue for imaging; note cooldown holds output
    draft = {
      ...draft,
      notes: `site cooldown until ${cd.cooldownUntil}`,
    };
  }

  draft = { ...draft, status: "waiting_for_after", updatedAt: now.toISOString() };
  return { items: [draft, ...items], seen: nextSeen, item: draft, reason: "enqueued" };
}

export function dueItems(items: PendingImageryItem[], now = new Date()): PendingImageryItem[] {
  const t = now.getTime();
  return items.filter((it) => {
    if (!["queued", "waiting_for_after"].includes(it.status)) return false;
    if (Date.parse(it.expiresAt) <= t) return false;
    return Date.parse(it.nextCheckAt) <= t;
  });
}

export function expireStale(items: PendingImageryItem[], now = new Date()): PendingImageryItem[] {
  const t = now.getTime();
  return items.map((it) => {
    if (["confirmed", "no_change", "expired", "superseded"].includes(it.status)) return it;
    if (Date.parse(it.expiresAt) <= t) {
      return { ...it, status: "expired" as QueueStatus, updatedAt: now.toISOString() };
    }
    return it;
  });
}

export function transition(
  item: PendingImageryItem,
  next: Partial<PendingImageryItem>,
  now = new Date(),
): PendingImageryItem {
  return {
    ...item,
    ...next,
    updatedAt: now.toISOString(),
  };
}

export function scheduleNextCheck(item: PendingImageryItem, hours = 24, now = new Date()): PendingImageryItem {
  return transition(item, {
    status: "waiting_for_after",
    nextCheckAt: new Date(now.getTime() + hours * 3600000).toISOString(),
  });
}

export function markNoChange(item: PendingImageryItem, now = new Date()): PendingImageryItem {
  const passes = item.clearAfterPasses + 1;
  if (passes >= 2) {
    return transition(item, {
      status: "no_change",
      clearAfterPasses: passes,
      notes: "2+ clear after passes, no visible change — silent close",
    }, now);
  }
  return scheduleNextCheck(
    transition(item, { clearAfterPasses: passes, attempts: item.attempts + 1 }, now),
    48,
    now,
  );
}

export function markConfirmed(
  item: PendingImageryItem,
  find: NonNullable<PendingImageryItem["find"]>,
  cooldown: SiteCooldown,
  now = new Date(),
): { item: PendingImageryItem; cooldown: SiteCooldown } {
  const until = addDaysISO(dayISO(now), COOLDOWN_DAYS) + "T" + now.toISOString().slice(11);
  return {
    item: transition(item, { status: "confirmed", find, attempts: item.attempts + 1 }, now),
    cooldown: {
      schema: "site_cooldown/v1",
      sites: {
        ...cooldown.sites,
        [item.siteId]: { lastOutputAt: now.toISOString(), cooldownUntil: until },
      },
    },
  };
}

export function outputAllowed(item: PendingImageryItem, cooldown: SiteCooldown, now = new Date()): boolean {
  const cd = cooldown.sites[item.siteId];
  if (!cd) return true;
  return Date.parse(cd.cooldownUntil) <= now.getTime();
}

export function emptySeen(): SeenPosts {
  return { schema: "seen_posts/v1", posts: {} };
}

export function emptyCooldown(): SiteCooldown {
  return { schema: "site_cooldown/v1", sites: {} };
}
