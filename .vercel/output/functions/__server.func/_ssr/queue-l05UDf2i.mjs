//#region node_modules/.nitro/vite/services/ssr/assets/queue-l05UDf2i.js
var SUDAN_REGION = {
	west: 21.5,
	south: 3,
	east: 39.5,
	north: 23.5
};
var SUDAN_WATCHLIST = [
	{
		id: "nyala-airport",
		name: "Nyala Airport",
		aliases: [
			"نيالا",
			"nyala air base",
			"nyala airport",
			"nyala"
		],
		state: "South Darfur",
		kind: "airport",
		priority: 1,
		lat: 12.0536,
		lon: 24.9562,
		halfSizeM: 3e3
	},
	{
		id: "el-fasher-airport",
		name: "El Fasher Airport",
		aliases: [
			"الفاشر",
			"el fasher airport",
			"al fashir",
			"el fasher",
			"fasher"
		],
		state: "North Darfur",
		kind: "airport",
		priority: 1,
		lat: 13.6147,
		lon: 25.3247,
		halfSizeM: 3e3
	},
	{
		id: "el-obeid-airport",
		name: "El Obeid Airport",
		aliases: [
			"الأبيض",
			"el obeid airport",
			"el-obeid",
			"obeid",
			"al ubayyid"
		],
		state: "North Kordofan",
		kind: "airport",
		priority: 1,
		lat: 13.1532,
		lon: 30.2327,
		halfSizeM: 3e3
	},
	{
		id: "khartoum-airport",
		name: "Khartoum International Airport",
		aliases: [
			"مطار الخرطوم",
			"khartoum airport",
			"khartoum international",
			"khartoum"
		],
		state: "Khartoum",
		kind: "airport",
		priority: 1,
		lat: 15.5895,
		lon: 32.5532,
		halfSizeM: 4e3
	},
	{
		id: "port-sudan-airport",
		name: "Port Sudan Airport",
		aliases: [
			"بورتسودان",
			"port sudan airport",
			"port sudan"
		],
		state: "Red Sea",
		kind: "airport",
		priority: 2,
		lat: 19.4336,
		lon: 37.2341,
		halfSizeM: 3e3
	},
	{
		id: "ed-damazin-airport",
		name: "Ed Damazin Airport",
		aliases: [
			"الدمازين",
			"ed damazin",
			"damazin"
		],
		state: "Blue Nile",
		kind: "airport",
		priority: 2,
		lat: 11.7859,
		lon: 34.3366,
		halfSizeM: 3e3
	},
	{
		id: "el-geneina-airport",
		name: "El Geneina Airport",
		aliases: [
			"الجنينة",
			"el geneina",
			"geneina",
			"ag geneina"
		],
		state: "West Darfur",
		kind: "airport",
		priority: 2,
		lat: 13.4817,
		lon: 22.4672,
		halfSizeM: 3e3
	},
	{
		id: "kufra-area",
		name: "Kufra area (Libya)",
		aliases: [
			"الكفرة",
			"kufra",
			"al kufrah"
		],
		state: "Libya",
		kind: "logistics",
		priority: 2,
		lat: 24.1789,
		lon: 23.3139,
		halfSizeM: 5e3
	},
	{
		id: "amdjarass-airfield",
		name: "Amdjarass airfield (Chad)",
		aliases: [
			"أم جرس",
			"amdjarass",
			"am djarass"
		],
		state: "Chad",
		kind: "airfield",
		priority: 2,
		lat: 16.0667,
		lon: 22.8333,
		halfSizeM: 3e3
	},
	{
		id: "abeche-airport",
		name: "Abeche Airport (Chad)",
		aliases: [
			"أبشي",
			"abeche",
			"abéché"
		],
		state: "Chad",
		kind: "airport",
		priority: 2,
		lat: 13.847,
		lon: 20.8443,
		halfSizeM: 3e3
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
		halfSizeM: 3e3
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
		halfSizeM: 3e3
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
		halfSizeM: 3e3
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
		halfSizeM: 3e3
	},
	{
		id: "bosaso",
		name: "Bosaso (Somalia)",
		aliases: [
			"بوصاصو",
			"bosaso",
			"boosaaso"
		],
		state: "Somalia",
		kind: "logistics",
		priority: 3,
		lat: 11.2753,
		lon: 49.1492,
		halfSizeM: 4e3
	}
];
function matchWatchlist(text) {
	const hay = text.toLowerCase();
	const hits = [];
	for (const site of SUDAN_WATCHLIST) if (site.aliases.some((a) => hay.includes(a.toLowerCase())) || hay.includes(site.name.toLowerCase())) hits.push(site);
	return hits.sort((a, b) => a.priority - b.priority);
}
function siteById(id) {
	return SUDAN_WATCHLIST.find((s) => s.id === id);
}
function routineSweepSites(maxPriority = 2) {
	return SUDAN_WATCHLIST.filter((s) => s.priority <= maxPriority);
}
function dayISO(d = /* @__PURE__ */ new Date()) {
	return d.toISOString().slice(0, 10);
}
function addDaysISO(iso, days) {
	const t = Date.parse(iso.slice(0, 10) + "T12:00:00Z");
	return new Date(t + days * 864e5).toISOString().slice(0, 10);
}
function randomId(prefix) {
	return `${prefix}_${Math.random().toString(16).slice(2, 6)}`;
}
function haversineKm(lat1, lon1, lat2, lon2) {
	const R = 6371;
	const p1 = lat1 * Math.PI / 180;
	const p2 = lat2 * Math.PI / 180;
	const dp = (lat2 - lat1) * Math.PI / 180;
	const dl = (lon2 - lon1) * Math.PI / 180;
	const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
	return 2 * R * Math.asin(Math.sqrt(h));
}
function filterFirmsRows$1(rows, sat, cursorKey, watchlist, region, radiusKm = 5, minFrp = 20) {
	let latest = cursorKey;
	const out = [];
	for (const r of rows) {
		const key = `${r.acq_date}T${(r.acq_time ?? "").padStart(4, "0")}`;
		if (cursorKey && key <= cursorKey) continue;
		if (key > latest) latest = key;
		const lat = Number(r.latitude);
		const lon = Number(r.longitude);
		const frp = Number(r.frp || 0);
		if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
		if (lat < region.south || lat > region.north || lon < region.west || lon > region.east) continue;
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
			nearSites: near.map((w) => w.id)
		});
	}
	return {
		newRows: out,
		latest
	};
}
function clusterHotspots(rows, km = 1) {
	const used = /* @__PURE__ */ new Set();
	const clusters = [];
	for (let i = 0; i < rows.length; i++) {
		if (used.has(i)) continue;
		const seed = rows[i];
		let lat = seed.lat;
		let lon = seed.lon;
		let frp = seed.frp;
		let n = 1;
		const sites = new Set(seed.nearSites);
		used.add(i);
		for (let j = i + 1; j < rows.length; j++) {
			if (used.has(j)) continue;
			const o = rows[j];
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
			nearSites: [...sites]
		});
	}
	return clusters;
}
var FIRMS_FEEDS = {
	J1: "https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Northern_and_Central_Africa_24h.csv",
	J2: "https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_Northern_and_Central_Africa_24h.csv"
};
function emptyFirmsCursor() {
	return {
		schema: "firms_cursor/v1",
		J1: "",
		J2: ""
	};
}
function parseCsv(text) {
	const lines = text.trim().split(/\r?\n/);
	if (lines.length < 2) return [];
	const headers = lines[0].split(",");
	return lines.slice(1).map((line) => {
		const cols = line.split(",");
		const row = {};
		headers.forEach((h, i) => {
			row[h.trim()] = (cols[i] ?? "").trim();
		});
		return row;
	});
}
function filterFirmsRows(rows, sat, cursorKey, watchlist, radiusKm = 5, minFrp = 20) {
	return filterFirmsRows$1(rows, sat, cursorKey, watchlist, SUDAN_REGION, radiusKm, minFrp);
}
async function fetchFirmsIncremental(cursor, watchlist) {
	const next = { ...cursor };
	const all = [];
	for (const sat of ["J1", "J2"]) {
		const res = await fetch(FIRMS_FEEDS[sat], {
			headers: { "User-Agent": "orbit-sudan-osint/1.0" },
			signal: AbortSignal.timeout(9e4)
		});
		if (!res.ok) continue;
		const { newRows, latest } = filterFirmsRows(parseCsv(await res.text()), sat, cursor[sat] || "", watchlist);
		next[sat] = latest || cursor[sat];
		all.push(...newRows);
	}
	return {
		hotspots: clusterHotspots(all),
		cursor: next
	};
}
var COOLDOWN_DAYS = 7;
function expireDaysFor(eventType) {
	if (eventType === "cargo_flight") return 14;
	return 30;
}
function makeLeadKey(lead) {
	if (lead.postId) return `${lead.source}:${lead.postId}`;
	if (lead.sourceUrl) return `${lead.source}:${lead.sourceUrl}`;
	return `${lead.source}:${lead.textExcerpt.slice(0, 80)}`;
}
function createQueueItem(input) {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const exp = addDaysISO(input.eventDate, expireDaysFor(input.eventType));
	return {
		id: `pi_${input.eventDate}_${input.siteId}_${randomId("").slice(1)}`,
		siteId: input.siteId,
		siteName: input.siteName,
		lat: input.lat,
		lon: input.lon,
		halfSizeM: input.halfSizeM ?? 3e3,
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
		notes: ""
	};
}
/** Merge same site ±2 days; mark seen posts. Returns null if duplicate/suppressed. */
function enqueueLead(items, seen, cooldown, draft, now = /* @__PURE__ */ new Date()) {
	const key = makeLeadKey(draft.lead);
	if (seen.posts[key]) return {
		items,
		seen,
		item: null,
		reason: "already_seen_post"
	};
	const nextSeen = {
		schema: "seen_posts/v1",
		posts: {
			...seen.posts,
			[key]: now.toISOString()
		}
	};
	const eventMs = Date.parse(draft.eventDate + "T12:00:00Z");
	const existing = items.find((it) => {
		if (it.siteId !== draft.siteId) return false;
		if ([
			"confirmed",
			"expired",
			"superseded"
		].includes(it.status)) return false;
		return Math.abs(Date.parse(it.eventDate + "T12:00:00Z") - eventMs) <= 1728e5;
	});
	if (existing) {
		const merged = {
			...existing,
			extraLeads: [...existing.extraLeads ?? [], draft.lead],
			updatedAt: now.toISOString(),
			notes: existing.notes || "merged duplicate lead"
		};
		return {
			items: items.map((it) => it.id === existing.id ? merged : it),
			seen: nextSeen,
			item: merged,
			reason: "merged"
		};
	}
	const cd = cooldown.sites[draft.siteId];
	if (cd && Date.parse(cd.cooldownUntil) > now.getTime()) draft = {
		...draft,
		notes: `site cooldown until ${cd.cooldownUntil}`
	};
	draft = {
		...draft,
		status: "waiting_for_after",
		updatedAt: now.toISOString()
	};
	return {
		items: [draft, ...items],
		seen: nextSeen,
		item: draft,
		reason: "enqueued"
	};
}
function dueItems(items, now = /* @__PURE__ */ new Date()) {
	const t = now.getTime();
	return items.filter((it) => {
		if (!["queued", "waiting_for_after"].includes(it.status)) return false;
		if (Date.parse(it.expiresAt) <= t) return false;
		return Date.parse(it.nextCheckAt) <= t;
	});
}
function expireStale(items, now = /* @__PURE__ */ new Date()) {
	const t = now.getTime();
	return items.map((it) => {
		if ([
			"confirmed",
			"no_change",
			"expired",
			"superseded"
		].includes(it.status)) return it;
		if (Date.parse(it.expiresAt) <= t) return {
			...it,
			status: "expired",
			updatedAt: now.toISOString()
		};
		return it;
	});
}
function transition(item, next, now = /* @__PURE__ */ new Date()) {
	return {
		...item,
		...next,
		updatedAt: now.toISOString()
	};
}
function scheduleNextCheck(item, hours = 24, now = /* @__PURE__ */ new Date()) {
	return transition(item, {
		status: "waiting_for_after",
		nextCheckAt: new Date(now.getTime() + hours * 36e5).toISOString()
	});
}
function markNoChange(item, now = /* @__PURE__ */ new Date()) {
	const passes = item.clearAfterPasses + 1;
	if (passes >= 2) return transition(item, {
		status: "no_change",
		clearAfterPasses: passes,
		notes: "2+ clear after passes, no visible change — silent close"
	}, now);
	return scheduleNextCheck(transition(item, {
		clearAfterPasses: passes,
		attempts: item.attempts + 1
	}, now), 48, now);
}
function markConfirmed(item, find, cooldown, now = /* @__PURE__ */ new Date()) {
	const until = addDaysISO(dayISO(now), COOLDOWN_DAYS) + "T" + now.toISOString().slice(11);
	return {
		item: transition(item, {
			status: "confirmed",
			find,
			attempts: item.attempts + 1
		}, now),
		cooldown: {
			schema: "site_cooldown/v1",
			sites: {
				...cooldown.sites,
				[item.siteId]: {
					lastOutputAt: now.toISOString(),
					cooldownUntil: until
				}
			}
		}
	};
}
function outputAllowed(item, cooldown, now = /* @__PURE__ */ new Date()) {
	const cd = cooldown.sites[item.siteId];
	if (!cd) return true;
	return Date.parse(cd.cooldownUntil) <= now.getTime();
}
function emptySeen() {
	return {
		schema: "seen_posts/v1",
		posts: {}
	};
}
function emptyCooldown() {
	return {
		schema: "site_cooldown/v1",
		sites: {}
	};
}
//#endregion
export { scheduleNextCheck as _, dueItems as a, emptySeen as c, fetchFirmsIncremental as d, markConfirmed as f, routineSweepSites as g, outputAllowed as h, dayISO as i, enqueueLead as l, matchWatchlist as m, addDaysISO as n, emptyCooldown as o, markNoChange as p, createQueueItem as r, emptyFirmsCursor as s, SUDAN_WATCHLIST as t, expireStale as u, siteById as v, transition as y };
