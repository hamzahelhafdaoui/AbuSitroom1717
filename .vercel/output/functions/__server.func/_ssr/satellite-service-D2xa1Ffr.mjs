import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { t as authMiddleware } from "./middleware-BIkDyDKx.mjs";
import { D as Flame, P as ClipboardList, h as Radar, p as RefreshCw, v as Play, w as LoaderCircle } from "../_libs/lucide-react.mjs";
import { n as cn } from "./utils-D5izKJMm.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { a as dueItems, c as emptySeen, l as enqueueLead, m as matchWatchlist, o as emptyCooldown, r as createQueueItem, s as emptyFirmsCursor, u as expireStale } from "./queue-l05UDf2i.mjs";
import { r as scanInput } from "./satellite-analysis-CBblDv6Y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/satellite-service-D2xa1Ffr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var runPipelineScan = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => {
	if (!Number.isFinite(data.lat) || !Number.isFinite(data.lon)) throw new Error("Invalid pin");
	if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate)) throw new Error("eventDate YYYY-MM-DD");
	return data;
}).handler(createSsrRpc("542a4bb54c0c79e86141636bb70f7e9d448b7aabd443fbbcc10e8f14c6e04c10"));
var processOneQueueItem = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => data).handler(createSsrRpc("473258e235bf30f80540aeae78c7dee729f9dc67198fefcbc492dc2c1b383a67"));
var fetchFirmsLeads = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => data).handler(createSsrRpc("643d67aa301aab288811d2c14af84efc3cdbfd568a5f4d6e5cfbcec20a1263d1"));
var buildLeadsFromClaim = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => data).handler(createSsrRpc("a4a5de933d61f843c7dd4b39a7ea3ba4b108b22eaddac4095b8b0002eb49fc55"));
var buildRoutineSweep = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("d94a77c979d0101530379a996b46fcea7e7cdbcafe01fec364f0ebcc7113ba7e"));
var usePipelineStore = create()(persist((set, get) => ({
	items: [],
	seen: emptySeen(),
	cooldown: emptyCooldown(),
	firmsCursor: emptyFirmsCursor(),
	lastResult: null,
	enqueue: (draft) => {
		const { items, seen, cooldown } = get();
		const r = enqueueLead(items, seen, cooldown, draft);
		set({
			items: expireStale(r.items),
			seen: r.seen
		});
		return {
			ok: Boolean(r.item),
			reason: r.reason
		};
	},
	setItems: (items) => set({ items: expireStale(items) }),
	setCooldown: (cooldown) => set({ cooldown }),
	setFirmsCursor: (firmsCursor) => set({ firmsCursor }),
	setLastResult: (lastResult) => set({ lastResult }),
	expire: () => set({ items: expireStale(get().items) })
}), { name: "orbit-pipeline-v1" }));
var GIBS_LAYERS = [
	{
		id: "modis_terra_correct",
		title: "MODIS Terra Corrected Reflectance",
		product: "MODIS_Terra_CorrectedReflectance_TrueColor",
		period: "daily",
		format: "jpg",
		matrix: "250m",
		note: "Daily true color — Worldview default look."
	},
	{
		id: "modis_aqua_correct",
		title: "MODIS Aqua Corrected Reflectance",
		product: "MODIS_Aqua_CorrectedReflectance_TrueColor",
		period: "daily",
		format: "jpg",
		matrix: "250m",
		note: "Afternoon pass; fills Terra gaps."
	},
	{
		id: "viirs_snpp",
		title: "VIIRS SNPP Corrected Reflectance",
		product: "VIIRS_SNPP_CorrectedReflectance_TrueColor",
		period: "daily",
		format: "jpg",
		matrix: "250m",
		note: "Sharper daily true color when available."
	},
	{
		id: "viirs_fires",
		title: "VIIRS SNPP Fires & Thermal Anomalies",
		product: "VIIRS_SNPP_Thermal_Anomalies_375m_Night",
		period: "daily",
		format: "png",
		matrix: "1km",
		note: "Thermal markers — not a strike map."
	},
	{
		id: "blue_marble",
		title: "Blue Marble Next Generation",
		product: "BlueMarble_NextGeneration",
		period: "composite",
		format: "jpg",
		matrix: "500m",
		note: "Cloud-free backdrop for orientation."
	}
];
var MATRIX = {
	"250m": "GoogleMapsCompatible_Level9",
	"500m": "GoogleMapsCompatible_Level8",
	"1km": "GoogleMapsCompatible_Level6",
	"2km": "GoogleMapsCompatible_Level6"
};
/** Daily GIBS products lag a few days — clamp so Browse is never a blank 404 sea. */
function gibsSafeDate(date, lagDays = 8) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return gibsSafeDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10), lagDays);
	const picked = Date.parse(`${date}T12:00:00Z`);
	const max = Date.now() - lagDays * 864e5;
	return new Date(Number.isFinite(picked) ? Math.min(picked, max) : max).toISOString().slice(0, 10);
}
/** WebMercator tile URL for GIBS (EPSG:3857). */
function gibsTileUrl(layer, date) {
	const time = layer.period === "composite" ? "default" : gibsSafeDate(date);
	return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer.product}/default/${time}/${MATRIX[layer.matrix]}/{z}/{y}/{x}.${layer.format}`;
}
function daysAgo(n) {
	return (/* @__PURE__ */ new Date(Date.now() - n * 864e5)).toISOString().slice(0, 10);
}
function rgbPreview(b64, w, h, label) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mb-1 font-mono text-[10px] uppercase text-subtle",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: (node) => {
			if (!node) return;
			node.width = w;
			node.height = h;
			const ctx = node.getContext("2d");
			if (!ctx) return;
			const raw = atob(b64);
			const rgb = new Uint8Array(raw.length);
			for (let i = 0; i < raw.length; i++) rgb[i] = raw.charCodeAt(i);
			const img = ctx.createImageData(w, h);
			for (let i = 0, p = 0; i < w * h; i++, p += 4) {
				img.data[p] = rgb[i * 3] ?? 0;
				img.data[p + 1] = rgb[i * 3 + 1] ?? 0;
				img.data[p + 2] = rgb[i * 3 + 2] ?? 0;
				img.data[p + 3] = 255;
			}
			ctx.putImageData(img, 0, 0);
		},
		className: "h-auto w-full rounded-md border border-border"
	})] });
}
function OrbitPipeline({ claim, pin }) {
	const items = usePipelineStore((s) => s.items);
	const enqueue = usePipelineStore((s) => s.enqueue);
	const setItems = usePipelineStore((s) => s.setItems);
	usePipelineStore((s) => s.cooldown);
	const setCooldown = usePipelineStore((s) => s.setCooldown);
	const firmsCursor = usePipelineStore((s) => s.firmsCursor);
	const setFirmsCursor = usePipelineStore((s) => s.setFirmsCursor);
	const lastResult = usePipelineStore((s) => s.lastResult);
	const setLastResult = usePipelineStore((s) => s.setLastResult);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [firmsNote, setFirmsNote] = (0, import_react.useState)("");
	const due = dueItems(items);
	const confirmed = items.filter((i) => i.status === "confirmed");
	const eventDate = gibsSafeDate(daysAgo(3));
	async function queueFromClaim() {
		setBusy("queue");
		setNote("");
		try {
			const local = matchWatchlist(claim);
			if (local.length) {
				for (const s of local) enqueue(createQueueItem({
					siteId: s.id,
					siteName: `${s.name}, ${s.state}`,
					lat: s.lat,
					lon: s.lon,
					halfSizeM: s.halfSizeM,
					eventType: /strike|bombed|drone|قصف/i.test(claim) ? "strike" : "other",
					eventDate,
					lead: {
						source: "claim",
						textExcerpt: claim.slice(0, 280),
						reportedAt: (/* @__PURE__ */ new Date()).toISOString()
					}
				}));
				setNote(`Queued ${local.length} watchlist site(s) from claim.`);
			} else {
				const remote = await buildLeadsFromClaim({ data: {
					text: claim,
					eventDate
				} });
				for (const it of remote.items) enqueue(it);
				setNote(remote.items.length ? `Queued ${remote.items.length} site(s).` : "No watchlist match — pin a place and run SWIR pipeline, or name a known airfield.");
			}
		} catch (e) {
			setNote(e instanceof Error ? e.message : "Queue failed");
		} finally {
			setBusy(null);
		}
	}
	async function queueRoutine() {
		setBusy("routine");
		setNote("");
		try {
			const sweep = await buildRoutineSweep();
			let n = 0;
			for (const it of sweep) if (enqueue(it).ok) n++;
			setNote(`Routine sweep: ${n} new priority-1/2 sites queued.`);
		} catch (e) {
			setNote(e instanceof Error ? e.message : "Sweep failed — sign in if required.");
		} finally {
			setBusy(null);
		}
	}
	async function pullFirms() {
		setBusy("firms");
		setFirmsNote("");
		try {
			const r = await fetchFirmsLeads({ data: { cursor: firmsCursor } });
			setFirmsCursor(r.cursor);
			let n = 0;
			for (const h of r.hotspots) {
				const siteId = h.nearSites[0];
				if (!siteId) continue;
				const item = createQueueItem({
					siteId,
					siteName: siteId,
					lat: h.lat,
					lon: h.lon,
					eventType: "burn",
					eventDate: h.acqDate,
					lead: {
						source: "firms",
						postId: `${h.sat}:${h.key}`,
						textExcerpt: `FIRMS ${h.sat} FRP ${h.frp.toFixed(1)} near ${siteId}`,
						reportedAt: `${h.acqDate}T${h.acqTime.slice(0, 2)}:${h.acqTime.slice(2)}:00Z`
					}
				});
				if (enqueue(item).ok) n++;
			}
			setFirmsNote(`FIRMS: ${r.hotspots.length} hotspot(s) after cursor; ${n} queued near watchlist.`);
		} catch (e) {
			setFirmsNote(e instanceof Error ? e.message : "FIRMS fetch failed");
		} finally {
			setBusy(null);
		}
	}
	async function processDue() {
		setBusy("due");
		setNote("");
		try {
			const batch = dueItems(usePipelineStore.getState().items).slice(0, 3);
			if (!batch.length) {
				setNote("No due queue items.");
				return;
			}
			let last = null;
			let nextItems = [...usePipelineStore.getState().items];
			let nextCd = usePipelineStore.getState().cooldown;
			for (const it of batch) {
				const r = await processOneQueueItem({ data: {
					item: it,
					cooldown: nextCd
				} });
				nextCd = r.cooldown;
				nextItems = nextItems.map((x) => x.id === it.id ? r.item : x);
				last = r.result;
			}
			setCooldown(nextCd);
			setItems(nextItems);
			setLastResult(last);
			setNote(last ? `Processed ${batch.length}. Last: ${last.status} · ${last.reason}${last.find ? ` · ${last.find.category}` : ""}` : "Done.");
		} catch (e) {
			setNote(e instanceof Error ? e.message : "Process failed");
		} finally {
			setBusy(null);
		}
	}
	async function runSwirAtPin() {
		if (!pin) return;
		setBusy("swir");
		setNote("");
		try {
			const result = await runPipelineScan({ data: {
				lat: pin.lat,
				lon: pin.lon,
				eventDate,
				halfSizeM: 3e3,
				leadText: claim || pin.name,
				eventType: /strike|bombed|drone/i.test(claim) ? "strike" : "other"
			} });
			setLastResult(result);
			setNote(result.find ? `FIND · ${result.find.category} (conf ${result.find.confidence})` : `No alert · ${result.reason} (silent if no_change)`);
		} catch (e) {
			setNote(e instanceof Error ? e.message : "SWIR pipeline failed");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-lg border border-orbit-amber/30 bg-surface/80 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 flex items-center gap-2 text-sm font-medium",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radar, { className: "size-4 text-orbit-amber" }), "Sudan OSINT pipeline"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Leads → pending-imagery queue → STAC S2 L2A COG windows (true colour + SWIR) → SCL crop check → dNBR cues. Never alerts on “no visible change.” Savanna burns filtered unless near a watchlist site or strike report."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !!busy || !claim.trim(),
						onClick: () => void queueFromClaim(),
						className: "inline-flex h-10 items-center gap-2 rounded-md border border-border bg-raised px-3 text-xs font-medium disabled:opacity-40",
						children: [busy === "queue" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "size-3.5" }), "Queue from claim"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !!busy,
						onClick: () => void queueRoutine(),
						className: "inline-flex h-10 items-center gap-2 rounded-md border border-border bg-raised px-3 text-xs font-medium disabled:opacity-40",
						children: [busy === "routine" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3.5" }), "Routine watchlist sweep"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !!busy,
						onClick: () => void pullFirms(),
						className: "inline-flex h-10 items-center gap-2 rounded-md border border-border bg-raised px-3 text-xs font-medium disabled:opacity-40",
						children: [busy === "firms" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "size-3.5" }), "Pull FIRMS leads"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !!busy || due.length === 0,
						onClick: () => void processDue(),
						className: "inline-flex h-10 items-center gap-2 rounded-md bg-orbit-amber px-3 text-xs font-medium text-orbit-ink disabled:opacity-40",
						children: [
							busy === "due" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5" }),
							"Process due (",
							due.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !!busy || !pin,
						onClick: () => void runSwirAtPin(),
						className: "inline-flex h-10 items-center gap-2 rounded-md border border-orbit-amber/40 bg-raised px-3 text-xs font-medium disabled:opacity-40",
						children: [busy === "swir" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radar, { className: "size-3.5" }), "SWIR pipeline at pin"]
					})
				]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: note
			}) : null,
			firmsNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-subtle",
				children: firmsNote
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid grid-cols-3 gap-2 font-mono text-[10px] text-subtle",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [items.length, " queued total"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [due.length, " due"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [confirmed.length, " confirmed finds"] })
				]
			}),
			items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 max-h-40 space-y-1 overflow-y-auto text-xs",
				children: items.slice(0, 12).map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: cn("rounded border border-border/80 px-2 py-1.5", it.status === "confirmed" && "border-orbit-amber/40 bg-raised", it.status === "no_change" && "opacity-50"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-fg",
						children: it.siteName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-2 font-mono text-[10px] text-subtle",
						children: [
							it.status,
							" · ",
							it.eventDate,
							" · ",
							it.eventType
						]
					})]
				}, it.id))
			}) : null,
			lastResult?.before && lastResult.after ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-[10px] uppercase tracking-wider text-orbit-amber",
						children: [
							"Last pipeline result · ",
							lastResult.status,
							" · ",
							lastResult.reason
						]
					}),
					lastResult.find ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: lastResult.find.category
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-xs text-muted",
							children: lastResult.find.whatChanged
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "No find surfaced (silent close / waiting / rejected)."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							rgbPreview(lastResult.before.trueColor, lastResult.before.width, lastResult.before.height, `Before TC · ${lastResult.before.datetime.slice(0, 10)}`),
							rgbPreview(lastResult.after.trueColor, lastResult.after.width, lastResult.after.height, `After TC · ${lastResult.after.datetime.slice(0, 10)}`),
							rgbPreview(lastResult.before.swir, lastResult.before.width, lastResult.before.height, "Before SWIR B12/B8A/B04"),
							rgbPreview(lastResult.after.swir, lastResult.after.width, lastResult.after.height, "After SWIR B12/B8A/B04")
						]
					}),
					lastResult.history?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: lastResult.history.map((h) => rgbPreview(h.trueColor, h.width, h.height, `History TC · ${h.datetime.slice(0, 10)}`))
					}) : null,
					lastResult.cues?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-[10px] text-subtle",
						children: [
							lastResult.cues.length,
							" dNBR/brightness cue block(s); top",
							" ",
							lastResult.cues[0].px,
							"px @ ",
							lastResult.cues[0].dxMEast,
							"m E /",
							" ",
							lastResult.cues[0].dyMNorth,
							"m N"
						]
					}) : null
				]
			}) : null
		]
	});
}
var runSatelliteAnalysis = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => scanInput(data)).handler(createSsrRpc("b92cb569c89837647f88274b87e4fe2b3a23661ae77698d10549593f36023b86"));
//#endregion
export { runSatelliteAnalysis as a, gibsTileUrl as i, OrbitPipeline as n, gibsSafeDate as r, GIBS_LAYERS as t };
