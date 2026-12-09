import { i as TSS_SERVER_FUNCTION, s as getRequestHeader } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/server-guard-CBpz2HEv.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/**
* Lightweight abuse guard for costly / paid server functions when the app is
* auth-off: same-origin browser calls only + per-key rate limit.
*/
var buckets = /* @__PURE__ */ new Map();
function clientKey(scope) {
	const fwd = getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
	const real = getRequestHeader("x-real-ip")?.trim();
	return `${scope}:${fwd || real || "unknown"}`;
}
/** Reject cross-site calls; allow same-origin / top-level / missing (non-browser). */
function assertSameOriginRequest() {
	const site = (getRequestHeader("sec-fetch-site") ?? "").toLowerCase();
	if (site === "cross-site" || site === "cross-origin") throw new Error("Blocked cross-site request.");
}
function assertRateLimit(scope, limit, windowMs) {
	const key = clientKey(scope);
	const now = Date.now();
	const bucket = buckets.get(key);
	if (!bucket || bucket.resetAt <= now) {
		buckets.set(key, {
			count: 1,
			resetAt: now + windowMs
		});
		return;
	}
	bucket.count += 1;
	if (bucket.count > limit) throw new Error("Too many requests — wait a minute and try again.");
}
function guardCostly(scope, limit = 8, windowMs = 6e4) {
	assertSameOriginRequest();
	assertRateLimit(scope, limit, windowMs);
}
//#endregion
export { guardCostly as n, createServerRpc as t };
