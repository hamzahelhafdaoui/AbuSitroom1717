/**
 * Lightweight abuse guard for costly / paid server functions when the app is
 * auth-off: same-origin browser calls only + per-key rate limit.
 */
import { getRequestHeader } from "@tanstack/react-start/server";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

function clientKey(scope: string): string {
  const fwd = getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
  const real = getRequestHeader("x-real-ip")?.trim();
  const ip = fwd || real || "unknown";
  return `${scope}:${ip}`;
}

/** Reject cross-site calls; allow same-origin / top-level / missing (non-browser). */
export function assertSameOriginRequest() {
  const site = (getRequestHeader("sec-fetch-site") ?? "").toLowerCase();
  if (site === "cross-site" || site === "cross-origin") {
    throw new Error("Blocked cross-site request.");
  }
}

export function assertRateLimit(scope: string, limit: number, windowMs: number) {
  const key = clientKey(scope);
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    throw new Error("Too many requests — wait a minute and try again.");
  }
}

export function guardCostly(scope: string, limit = 8, windowMs = 60_000) {
  assertSameOriginRequest();
  assertRateLimit(scope, limit, windowMs);
}
