import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-BIkDyDKx.mjs";
import { t as guardCostly } from "./server-guard-C14MgXZL.mjs";
import { _ as scheduleNextCheck, d as fetchFirmsIncremental, f as markConfirmed, g as routineSweepSites, h as outputAllowed, i as dayISO, m as matchWatchlist, n as addDaysISO, p as markNoChange, r as createQueueItem, t as SUDAN_WATCHLIST, v as siteById, y as transition } from "./queue-l05UDf2i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/service-pNp30FJi.js
var KEY = {
	B02: "blue",
	B03: "green",
	B04: "red",
	B8A: "nir08",
	B12: "swir22",
	SCL: "scl"
};
/** Scale DN by 0.0001 — do NOT subtract metadata -0.1 offset (guide §3.1). */
var REFLECTANCE_SCALE = 1e-4;
function clampWindow(win, width, height) {
	const [x0, y0, x1, y1] = win;
	const cx0 = Math.max(0, Math.min(width, x0));
	const cy0 = Math.max(0, Math.min(height, y0));
	const cx1 = Math.max(0, Math.min(width, x1));
	const cy1 = Math.max(0, Math.min(height, y1));
	return {
		win: [
			cx0,
			cy0,
			cx1,
			cy1
		],
		padL: cx0 - x0,
		padT: cy0 - y0,
		padR: x1 - cx1,
		padB: y1 - cy1
	};
}
async function readBandWindow(href, epsg, lat, lon, halfM, n, nearest, signal) {
	const { fromUrl } = await import("../_libs/geotiff+[...].mjs").then((n) => n.t);
	const { default: proj4 } = await import("../_libs/proj4+wkt-parser.mjs").then((n) => n.t);
	const [cx, cy] = proj4("EPSG:4326", `+proj=utm +zone=${epsg % 100} ${epsg >= 32700 ? "+south " : ""}+datum=WGS84 +units=m +no_defs`, [lon, lat]);
	const tif = await fromUrl(href, { allowFullFile: false }, signal);
	try {
		const img = await tif.getImage();
		const [ox, oy] = img.getOrigin();
		const [rx, ry] = img.getResolution();
		const { win, padL, padT, padR, padB } = clampWindow([
			Math.floor((cx - halfM - ox) / rx),
			Math.floor((cy + halfM - oy) / ry),
			Math.ceil((cx + halfM - ox) / rx),
			Math.ceil((cy - halfM - oy) / ry)
		], img.getWidth(), img.getHeight());
		const readW = Math.max(1, win[2] - win[0]);
		const readH = Math.max(1, win[3] - win[1]);
		const fullW = readW + Math.max(0, padL) + Math.max(0, padR);
		const fullH = readH + Math.max(0, padT) + Math.max(0, padB);
		const data = await img.readRasters({
			window: win,
			width: Math.max(1, Math.round(readW / fullW * n)),
			height: Math.max(1, Math.round(readH / fullH * n)),
			fillValue: 0,
			resampleMethod: nearest ? "nearest" : "bilinear",
			signal
		});
		const src = data[0];
		const sw = data.width ?? Math.round(Math.sqrt(src.length));
		const sh = data.height ?? Math.ceil(src.length / sw);
		const out = nearest ? new Uint8Array(n * n) : new Float32Array(n * n);
		const oxOut = Math.round(Math.max(0, padL) / fullW * n);
		const oyOut = Math.round(Math.max(0, padT) / fullH * n);
		const dw = Math.min(n - oxOut, sw);
		const dh = Math.min(n - oyOut, sh);
		for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
			const v = src[y * sw + x] ?? 0;
			out[(oyOut + y) * n + (oxOut + x)] = v;
		}
		return out;
	} finally {
		await tif.close();
	}
}
var cache = /* @__PURE__ */ new Map();
function cogCacheKey(sceneId, lat, lon, halfM) {
	return `${sceneId}_${lat.toFixed(4)}_${lon.toFixed(4)}_${halfM}`;
}
async function readWindow(scene, lat, lon, halfM, signal) {
	const n = Math.max(64, Math.min(1e3, Math.round(2 * halfM / 10)));
	const key = cogCacheKey(scene.id, lat, lon, halfM);
	const hit = cache.get(key);
	if (hit) return hit;
	const bands = {
		width: n,
		height: n,
		scene
	};
	await Promise.all(Object.keys(KEY).map(async (b) => {
		const asset = KEY[b];
		const href = scene.assets[asset];
		if (!href) throw new Error(`Missing asset ${asset} on ${scene.id}`);
		const nearest = b === "SCL";
		const raw = await readBandWindow(href, scene.epsg, lat, lon, halfM, n, nearest, signal);
		if (b === "SCL") bands.SCL = raw instanceof Uint8Array ? raw : Uint8Array.from(raw);
		else {
			const f = new Float32Array(raw.length);
			for (let i = 0; i < raw.length; i++) f[i] = Number(raw[i]) * REFLECTANCE_SCALE;
			bands[b] = f;
		}
	}));
	const cube = bands;
	if (cache.size > 24) {
		const first = cache.keys().next().value;
		if (first) cache.delete(first);
	}
	cache.set(key, cube);
	return cube;
}
var SAVANNA_BURN_LAT = {
	min: 9,
	max: 11
};
function rejectFind$1(category, ctx) {
	const burnish = /burn/i.test(category) || ctx.eventType === "burn";
	const drySeason = ctx.month >= 11 || ctx.month <= 4;
	const inSavanna = ctx.lat >= SAVANNA_BURN_LAT.min && ctx.lat <= SAVANNA_BURN_LAT.max;
	if (burnish && drySeason && inSavanna) {
		const military = ctx.nearWatchlist && (ctx.siteKind === "airport" || ctx.siteKind === "airfield" || ctx.siteKind === "base" || ctx.siteKind === "camp" || ctx.siteKind === "logistics");
		const reported = /strike|attack|bombed|قصف|غارة|drone|airstrike/i.test(ctx.leadText);
		if (!military && !reported) return "savanna_ag_burn";
	}
	if (!ctx.cuesCount && !/aircraft|apron/i.test(category)) {
		if (!/aircraft/i.test(category) && !ctx.geometricHint) return "no_cue_boxes";
	}
	if (/vegetation|seasonal|farm|quarry|mining/i.test(category) && !ctx.nearWatchlist) return "civilian_only";
	return null;
}
function rejectFind(category, ctx) {
	return rejectFind$1(category, ctx);
}
/** SCL crop quality — guide §5.3. Bad: nodata, defective, shadow, cloud med/high, cirrus. */
var SCL_BAD = /* @__PURE__ */ new Set([
	0,
	1,
	3,
	8,
	9,
	10
]);
function cropQuality(scl) {
	const n = scl.length;
	if (!n) return {
		badPct: 100,
		nodataPct: 100,
		usable: false
	};
	let bad = 0;
	let nodata = 0;
	for (let i = 0; i < n; i++) {
		const v = scl[i];
		if (SCL_BAD.has(v)) bad++;
		if (v === 0) nodata++;
	}
	const badFrac = bad / n;
	const nodataFrac = nodata / n;
	return {
		badPct: Math.round(badFrac * 1e3) / 10,
		nodataPct: Math.round(nodataFrac * 1e3) / 10,
		usable: badFrac < .1 && nodataFrac < .05
	};
}
/** Mask pixels bad on either date. */
function eitherBadMask(beforeScl, afterScl) {
	const n = Math.min(beforeScl.length, afterScl.length);
	const out = new Uint8Array(n);
	for (let i = 0; i < n; i++) out[i] = SCL_BAD.has(beforeScl[i]) || SCL_BAD.has(afterScl[i]) ? 1 : 0;
	return out;
}
function stack3(b, keys) {
	const n = b.width * b.height;
	const out = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) {
		out[i * 3] = b[keys[0]][i];
		out[i * 3 + 1] = b[keys[1]][i];
		out[i * 3 + 2] = b[keys[2]][i];
	}
	return out;
}
function percentile(sorted, p) {
	if (!sorted.length) return 0;
	return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p / 100 * (sorted.length - 1))))];
}
/** Shared stretch across all scenes for comparable dates. */
function sharedStretch(scenes, keys, loP = 1, hiP = 99.5) {
	const channels = [
		[],
		[],
		[]
	];
	for (const s of scenes) {
		const st = stack3(s, keys);
		for (let i = 0; i < s.width * s.height; i++) for (let c = 0; c < 3; c++) {
			const v = st[i * 3 + c];
			if (v > 0) channels[c].push(v);
		}
	}
	const lo = [
		0,
		0,
		0
	];
	const hi = [
		1,
		1,
		1
	];
	for (let c = 0; c < 3; c++) {
		const arr = Float32Array.from(channels[c].sort((a, b) => a - b));
		lo[c] = percentile(arr, loP);
		hi[c] = Math.max(lo[c] + 1e-6, percentile(arr, hiP));
	}
	return {
		lo,
		hi
	};
}
function renderRgb(b, keys, lo, hi, gamma = .8) {
	const n = b.width * b.height;
	const st = stack3(b, keys);
	const out = new Uint8Array(n * 3);
	const isTc = keys[0] === "B04";
	for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
		let v = (st[i * 3 + c] - lo[c]) / (hi[c] - lo[c] + 1e-9);
		v = Math.min(1, Math.max(0, v));
		if (isTc) v = v ** gamma;
		out[i * 3 + c] = Math.round(v * 255);
	}
	return out;
}
function trueColorKeys() {
	return [
		"B04",
		"B03",
		"B02"
	];
}
function swirKeys() {
	return [
		"B12",
		"B8A",
		"B04"
	];
}
function nbr(b, i) {
	const n = b.B8A[i];
	const s = b.B12[i];
	return (n - s) / (n + s + 1e-6);
}
/** dNBR + brightness delta → 200 m block cues (guide §5.5). */
function changeCues(before, after, blockPx = 20, minPx = 15) {
	const w = Math.min(before.width, after.width);
	const h = Math.min(before.height, after.height);
	const bad = eitherBadMask(before.SCL, after.SCL);
	const m = new Uint8Array(w * h);
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const i = y * before.width + x;
		const j = y * after.width + x;
		if (bad[i] || bad[j]) continue;
		const dn = nbr(before, i) - nbr(after, j);
		const db = after.B04[j] - before.B04[i];
		if (dn > .15 || db > .08) m[y * w + x] = 1;
	}
	const B = blockPx;
	const H = Math.floor(h / B);
	const W = Math.floor(w / B);
	const C = Math.floor(w / 2);
	const out = [];
	for (let by = 0; by < H; by++) for (let bx = 0; bx < W; bx++) {
		let px = 0;
		for (let yy = 0; yy < B; yy++) for (let xx = 0; xx < B; xx++) px += m[(by * B + yy) * w + (bx * B + xx)];
		if (px >= minPx) out.push({
			px,
			dxMEast: Math.round(((bx + .5) * B - C) * 10),
			dyMNorth: Math.round((C - (by + .5) * B) * 10)
		});
	}
	return out.sort((a, b) => b.px - a.px).slice(0, 20);
}
function packRgbBase64(rgb) {
	return Buffer.from(rgb).toString("base64");
}
/** Rule-based triage when VLM unavailable — only surfaces strong geometric cues. */
function ruleTriage(cues, eventType, leadText) {
	if (!cues.length) return {
		find: false,
		category: "",
		whatChanged: "",
		confidence: 1
	};
	const top = cues[0];
	const aircraft = /cargo|il-76|c-130|aircraft|apron|plane|طائرة/i.test(leadText);
	const strike = /strike|bombed|drone|قصف|غارة|attack/i.test(leadText) || eventType === "strike";
	const road = /road|graded|track|طريق/i.test(leadText) || eventType === "road";
	const pad = /pad|compound|berm|camp|pad/i.test(leadText) || eventType === "pad" || eventType === "camp";
	let category = "new cleared pad/compound/berm";
	if (strike) category = "strike damage";
	else if (aircraft) category = "large aircraft on apron";
	else if (road) category = "new graded road";
	else if (pad) category = "new cleared pad/compound/berm";
	else if (eventType === "buildup") category = "camp or force build-up";
	return {
		find: true,
		category,
		whatChanged: `Bright/burn change cue cluster (~${top.px} px in 200 m block) ${top.dxMEast} m E, ${top.dyMNorth} m N of crop centre. Confirm on true colour + SWIR.`,
		confidence: top.px >= 40 ? 2 : 1
	};
}
var STAC = "https://earth-search.aws.element84.com/v1/search";
var BAND_ASSETS = [
	"blue",
	"green",
	"red",
	"nir08",
	"swir22",
	"scl"
];
function assetAllowed(url) {
	try {
		const u = new URL(url);
		return u.protocol === "https:" && u.hostname === "sentinel-cogs.s3.us-west-2.amazonaws.com";
	} catch {
		return false;
	}
}
function mapFeature(f) {
	if (!f?.id || !f.properties) return null;
	const assets = {};
	for (const k of BAND_ASSETS) {
		const href = f.assets?.[k]?.href;
		if (href && assetAllowed(href)) assets[k] = href;
	}
	if (!assets.red || !assets.green || !assets.blue || !assets.scl) return null;
	const epsg = f.properties["proj:epsg"];
	if (!Number.isInteger(epsg)) return null;
	const datetime = f.properties.datetime;
	return {
		id: f.id,
		datetime,
		date: datetime.slice(0, 10),
		cloud: f.properties["eo:cloud_cover"] ?? 100,
		tile: f.properties["grid:code"] ?? "",
		epsg,
		assets
	};
}
/** POST search with pagination via links[rel=next]. */
async function searchScenes(lon, lat, startISO, endISO, maxCloud = 70, signal) {
	const body = {
		collections: ["sentinel-2-l2a"],
		intersects: {
			type: "Point",
			coordinates: [lon, lat]
		},
		datetime: `${startISO}/${endISO}`,
		query: { "eo:cloud_cover": { lt: maxCloud } },
		sortby: [{
			field: "properties.datetime",
			direction: "desc"
		}],
		limit: 50
	};
	const items = [];
	let url = STAC;
	let payload = body;
	for (;;) {
		const res = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
			signal
		});
		if (!res.ok) throw new Error(`STAC HTTP ${res.status}`);
		const page = await res.json();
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
/** Before = latest on/before event; after = first after event. Prefer shared tile. */
function pickBeforeAfter(scenes, eventDate) {
	const sorted = [...scenes].sort((a, b) => a.datetime.localeCompare(b.datetime));
	const beforeCands = sorted.filter((s) => s.date <= eventDate);
	const afterCands = sorted.filter((s) => s.date > eventDate);
	const before = beforeCands.length ? beforeCands[beforeCands.length - 1] : null;
	let after = null;
	if (before) after = afterCands.find((s) => s.tile === before.tile && s.epsg === before.epsg) ?? null;
	if (!after) after = afterCands[0] ?? null;
	return {
		before,
		after
	};
}
/** History strip dates: ~12mo earlier, intermediate, etc. */
function pickHistory(scenes, before, after, limit = 2) {
	const tile = after.tile || before.tile;
	const pool = scenes.filter((s) => s.id !== before.id && s.id !== after.id).filter((s) => !tile || s.tile === tile).sort((a, b) => a.datetime.localeCompare(b.datetime));
	const yearAgo = Date.parse(after.date + "T12:00:00Z") - 31536e6;
	const older = pool.filter((s) => Date.parse(s.date + "T12:00:00Z") <= yearAgo);
	const mid = pool.filter((s) => s.date > before.date && s.date < after.date);
	const out = [];
	if (older.length) out.push(older[older.length - 1]);
	if (mid.length) out.push(mid[Math.floor(mid.length / 2)]);
	return out.slice(0, limit);
}
function toCrop(cube, tc, swir) {
	const q = cropQuality(cube.SCL);
	return {
		sceneId: cube.scene.id,
		datetime: cube.scene.datetime,
		cloud: cube.scene.cloud,
		tile: cube.scene.tile,
		width: cube.width,
		height: cube.height,
		trueColor: packRgbBase64(tc),
		swir: packRgbBase64(swir),
		badPct: q.badPct,
		usable: q.usable
	};
}
async function loadAndRender(scenes, lat, lon, halfM, signal) {
	const cubes = [];
	for (const s of scenes) cubes.push(await readWindow(s, lat, lon, halfM, signal));
	const tcStretch = sharedStretch(cubes, trueColorKeys());
	const swirStretch = sharedStretch(cubes, swirKeys());
	return {
		cubes,
		crops: cubes.map((c) => toCrop(c, renderRgb(c, trueColorKeys(), tcStretch.lo, tcStretch.hi, .8), renderRgb(c, swirKeys(), swirStretch.lo, swirStretch.hi, 1)))
	};
}
async function processQueueItem(item, cooldown, signal) {
	const site = siteById(item.siteId);
	const halfM = item.halfSizeM;
	const start = addDaysISO(item.eventDate, -40);
	const end = addDaysISO(item.eventDate, 45) + "T23:59:59Z";
	let working = transition(item, {
		status: "processing",
		attempts: item.attempts + 1
	});
	const scenes = await searchScenes(item.lon, item.lat, `${start}T00:00:00Z`, end, 75, signal);
	const { before, after } = pickBeforeAfter(scenes, item.eventDate);
	if (!after) {
		working = scheduleNextCheck(transition(working, {
			status: "waiting_for_after",
			notes: "No after scene in catalogue yet"
		}), 24);
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: "waiting_no_after_scene"
			},
			item: working,
			cooldown
		};
	}
	if (item.latestCheckedSceneDate && after.date <= item.latestCheckedSceneDate && item.status === "waiting_for_after") {
		working = scheduleNextCheck(working, 24);
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: "no_newer_scene"
			},
			item: working,
			cooldown
		};
	}
	if (!before) {
		working = scheduleNextCheck(transition(working, {
			beforeSceneId: null,
			notes: "No before scene — waiting for longer archive window",
			latestCheckedSceneId: after.id,
			latestCheckedSceneDate: after.date
		}), 24);
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: "waiting_no_before_scene"
			},
			item: working,
			cooldown
		};
	}
	const { cubes, crops } = await loadAndRender([
		before,
		after,
		...pickHistory(scenes, before, after, 2)
	], item.lat, item.lon, halfM, signal);
	const beforeCrop = crops[0];
	const afterCrop = crops[1];
	const historyCrops = crops.slice(2);
	working = transition(working, {
		beforeSceneId: before.id,
		beforeSceneDate: before.date,
		latestCheckedSceneId: after.id,
		latestCheckedSceneDate: after.date
	});
	if (!afterCrop.usable) {
		working = scheduleNextCheck(transition(working, { notes: `After crop cloudy (bad ${afterCrop.badPct}%)` }), 24);
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: "after_crop_cloudy",
				before: beforeCrop,
				after: afterCrop,
				history: historyCrops
			},
			item: working,
			cooldown
		};
	}
	if (!beforeCrop.usable) {
		working = scheduleNextCheck(transition(working, { notes: `Before crop cloudy (bad ${beforeCrop.badPct}%)` }), 24);
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: "before_crop_cloudy",
				before: beforeCrop,
				after: afterCrop,
				history: historyCrops
			},
			item: working,
			cooldown
		};
	}
	const cues = changeCues(cubes[0], cubes[1]);
	const triage = ruleTriage(cues, item.eventType, item.lead.textExcerpt);
	const month = Number(after.date.slice(5, 7));
	const reject = triage.find ? rejectFind(triage.category, {
		lat: item.lat,
		lon: item.lon,
		eventType: item.eventType,
		leadText: item.lead.textExcerpt,
		nearWatchlist: true,
		siteKind: site?.kind,
		month,
		cuesCount: cues.length,
		geometricHint: cues.length > 0
	}) : "no_visible_change";
	if (!triage.find || reject) {
		working = markNoChange(transition(working, { notes: reject === "no_visible_change" || !triage.find ? "no visible change" : `rejected:${reject}` }));
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: reject || "no_visible_change",
				before: beforeCrop,
				after: afterCrop,
				history: historyCrops,
				cues
			},
			item: working,
			cooldown
		};
	}
	if (!outputAllowed(working, cooldown)) {
		working = scheduleNextCheck(transition(working, { notes: `find held for site cooldown · ${triage.category}` }), 48);
		return {
			result: {
				itemId: item.id,
				status: working.status,
				reason: "cooldown_hold",
				before: beforeCrop,
				after: afterCrop,
				history: historyCrops,
				cues,
				find: {
					category: triage.category,
					whatChanged: triage.whatChanged,
					confidence: triage.confidence,
					sceneBefore: before.id,
					sceneAfter: after.id
				}
			},
			item: working,
			cooldown
		};
	}
	const find = {
		category: triage.category,
		whatChanged: triage.whatChanged,
		confidence: triage.confidence,
		firstVisibleDate: after.date,
		sceneBefore: before.id,
		sceneAfter: after.id
	};
	const marked = markConfirmed(working, find, cooldown);
	return {
		result: {
			itemId: item.id,
			status: "confirmed",
			reason: "visible_change",
			before: beforeCrop,
			after: afterCrop,
			history: historyCrops,
			cues,
			find
		},
		item: marked.item,
		cooldown: marked.cooldown
	};
}
/** One-shot pin scan (claim → place) using the same SWIR/dNBR path. */
async function scanPinPipeline(input) {
	const { result } = await processQueueItem({
		id: "ad_hoc",
		siteId: "ad-hoc",
		siteName: `${input.lat.toFixed(3)}, ${input.lon.toFixed(3)}`,
		lat: input.lat,
		lon: input.lon,
		halfSizeM: input.halfSizeM ?? 3e3,
		eventType: input.eventType ?? "other",
		eventDate: input.eventDate,
		lead: {
			source: "claim",
			textExcerpt: input.leadText ?? "",
			reportedAt: (/* @__PURE__ */ new Date()).toISOString()
		},
		beforeSceneId: null,
		beforeSceneDate: null,
		latestCheckedSceneId: null,
		latestCheckedSceneDate: null,
		clearAfterPasses: 0,
		attempts: 0,
		status: "queued",
		nextCheckAt: (/* @__PURE__ */ new Date()).toISOString(),
		expiresAt: addDaysISO(input.eventDate, 30) + "T00:00:00Z",
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		notes: ""
	}, {
		schema: "site_cooldown/v1",
		sites: {}
	});
	return result;
}
function guessEventType(text) {
	if (/strike|bombed|drone|قصف|غارة|airstrike/i.test(text)) return "strike";
	if (/cargo|il-76|c-130|aircraft|طائرة شحن/i.test(text)) return "cargo_flight";
	if (/road|graded|track/i.test(text)) return "road";
	if (/camp|tent|compound|berm|pad/i.test(text)) return "camp";
	if (/burn|fire|smoke/i.test(text)) return "burn";
	return "other";
}
var runPipelineScan_createServerFn_handler = createServerRpc({
	id: "542a4bb54c0c79e86141636bb70f7e9d448b7aabd443fbbcc10e8f14c6e04c10",
	name: "runPipelineScan",
	filename: "src/lib/pipeline/service.ts"
}, (opts) => runPipelineScan.__executeServer(opts));
var runPipelineScan = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => {
	if (!Number.isFinite(data.lat) || !Number.isFinite(data.lon)) throw new Error("Invalid pin");
	if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate)) throw new Error("eventDate YYYY-MM-DD");
	return data;
}).handler(runPipelineScan_createServerFn_handler, async ({ data }) => {
	guardCostly("pipeline-scan", 3, 6e4);
	return scanPinPipeline({
		...data,
		halfSizeM: data.halfSizeM ?? 3e3
	});
});
var processOneQueueItem_createServerFn_handler = createServerRpc({
	id: "473258e235bf30f80540aeae78c7dee729f9dc67198fefcbc492dc2c1b383a67",
	name: "processOneQueueItem",
	filename: "src/lib/pipeline/service.ts"
}, (opts) => processOneQueueItem.__executeServer(opts));
var processOneQueueItem = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => data).handler(processOneQueueItem_createServerFn_handler, async ({ data }) => {
	guardCostly("pipeline-queue", 4, 6e4);
	return processQueueItem(data.item, data.cooldown, AbortSignal.timeout(15e4));
});
var fetchFirmsLeads_createServerFn_handler = createServerRpc({
	id: "643d67aa301aab288811d2c14af84efc3cdbfd568a5f4d6e5cfbcec20a1263d1",
	name: "fetchFirmsLeads",
	filename: "src/lib/pipeline/service.ts"
}, (opts) => fetchFirmsLeads.__executeServer(opts));
var fetchFirmsLeads = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => data).handler(fetchFirmsLeads_createServerFn_handler, async ({ data }) => {
	guardCostly("firms-leads", 6, 6e4);
	return fetchFirmsIncremental(data.cursor, SUDAN_WATCHLIST);
});
var buildLeadsFromClaim_createServerFn_handler = createServerRpc({
	id: "a4a5de933d61f843c7dd4b39a7ea3ba4b108b22eaddac4095b8b0002eb49fc55",
	name: "buildLeadsFromClaim",
	filename: "src/lib/pipeline/service.ts"
}, (opts) => buildLeadsFromClaim.__executeServer(opts));
var buildLeadsFromClaim = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => data).handler(buildLeadsFromClaim_createServerFn_handler, async ({ data }) => {
	const sites = matchWatchlist(data.text);
	const eventDate = data.eventDate || dayISO();
	const eventType = guessEventType(data.text);
	return {
		items: sites.map((s) => createQueueItem({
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
				reportedAt: (/* @__PURE__ */ new Date()).toISOString()
			}
		})),
		sites
	};
});
var buildRoutineSweep_createServerFn_handler = createServerRpc({
	id: "d94a77c979d0101530379a996b46fcea7e7cdbcafe01fec364f0ebcc7113ba7e",
	name: "buildRoutineSweep",
	filename: "src/lib/pipeline/service.ts"
}, (opts) => buildRoutineSweep.__executeServer(opts));
var buildRoutineSweep = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(buildRoutineSweep_createServerFn_handler, async () => {
	const eventDate = dayISO();
	return routineSweepSites(2).map((s) => createQueueItem({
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
			reportedAt: (/* @__PURE__ */ new Date()).toISOString()
		}
	}));
});
//#endregion
export { buildLeadsFromClaim_createServerFn_handler, buildRoutineSweep_createServerFn_handler, fetchFirmsLeads_createServerFn_handler, processOneQueueItem_createServerFn_handler, runPipelineScan_createServerFn_handler };
