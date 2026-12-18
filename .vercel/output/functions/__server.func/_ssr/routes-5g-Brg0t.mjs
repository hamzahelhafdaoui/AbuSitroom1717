import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DFIQn9xn.mjs";
import { a as createSsrRpc, c as gibsSafeDate, d as guessFromClaim, f as imageryLinks, h as searchPlaces, i as cn, l as gibsTileUrl, m as runSatelliteAnalysis, n as PAD_CONFIRM_CHECKLIST, o as geocodePlace, p as parseCoord, r as UserButton, s as geocodePlacesClient, t as GIBS_LAYERS, u as guessForChange } from "./utils-BvTN5w3x.mjs";
import { a as RefreshCw, c as MapPin, d as ExternalLink, f as Crosshair, i as ScanSearch, l as LoaderCircle, n as SquareCheckBig, o as Radar, p as ClipboardList, s as Play, u as Flame } from "../_libs/lucide-react.mjs";
import { a as dueItems, c as emptySeen, l as enqueueLead, m as matchWatchlist, o as emptyCooldown, r as createQueueItem, s as emptyFirmsCursor, u as expireStale } from "./queue-l05UDf2i.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-5g-Brg0t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DARK = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
function OrbitBrowseMap({ lat, lon, date, layer, className }) {
	const host = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const markerRef = (0, import_react.useRef)(null);
	const layerId = (0, import_react.useRef)(layer.id);
	const propsRef = (0, import_react.useRef)({
		lat,
		lon,
		date,
		layer
	});
	propsRef.current = {
		lat,
		lon,
		date,
		layer
	};
	(0, import_react.useEffect)(() => {
		if (!host.current || mapRef.current) return;
		let cancelled = false;
		import("../_libs/maplibre-gl.mjs").then((n) => n.t).then((maplibregl) => {
			if (cancelled || !host.current || mapRef.current) return;
			const { Map, Marker, NavigationControl } = maplibregl;
			const p = propsRef.current;
			const style = {
				version: 8,
				sources: {
					dark: {
						type: "raster",
						tiles: [DARK],
						tileSize: 256,
						attribution: "Esri"
					},
					gibs: {
						type: "raster",
						tiles: [gibsTileUrl(p.layer, p.date)],
						tileSize: 256,
						attribution: "NASA GIBS"
					}
				},
				layers: [{
					id: "dark",
					type: "raster",
					source: "dark"
				}, {
					id: "gibs",
					type: "raster",
					source: "gibs",
					paint: { "raster-opacity": .92 }
				}]
			};
			const map = new Map({
				container: host.current,
				style,
				center: [p.lon, p.lat],
				zoom: 5.4,
				attributionControl: { compact: true }
			});
			map.addControl(new NavigationControl({ visualizePitch: false }), "top-right");
			markerRef.current = new Marker({ color: "#e8a54b" }).setLngLat([p.lon, p.lat]).addTo(map);
			mapRef.current = map;
			layerId.current = p.layer.id;
		});
		return () => {
			cancelled = true;
			markerRef.current?.remove();
			markerRef.current = null;
			mapRef.current?.remove();
			mapRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!map) return;
		map.easeTo({
			center: [lon, lat],
			duration: 700
		});
		markerRef.current?.setLngLat([lon, lat]);
	}, [lat, lon]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!map || !map.isStyleLoaded()) return;
		const src = map.getSource("gibs");
		if (!src) return;
		const tiles = [gibsTileUrl(layer, date)];
		if (typeof src.setTiles === "function") src.setTiles(tiles);
		else {
			map.removeLayer("gibs");
			map.removeSource("gibs");
			map.addSource("gibs", {
				type: "raster",
				tiles,
				tileSize: 256,
				attribution: "NASA GIBS"
			});
			map.addLayer({
				id: "gibs",
				type: "raster",
				source: "gibs",
				paint: { "raster-opacity": .92 }
			});
		}
		layerId.current = layer.id;
	}, [layer, date]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: host,
		className,
		role: "img",
		"aria-label": `${layer.title} at ${lat.toFixed(2)}, ${lon.toFixed(2)}`
	});
}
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
function daysAgo$1(n) {
	return (/* @__PURE__ */ new Date(Date.now() - n * 864e5)).toISOString().slice(0, 10);
}
function rgbPreview$1(b64, w, h, label) {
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
	const eventDate = gibsSafeDate(daysAgo$1(3));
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
							rgbPreview$1(lastResult.before.trueColor, lastResult.before.width, lastResult.before.height, `Before TC · ${lastResult.before.datetime.slice(0, 10)}`),
							rgbPreview$1(lastResult.after.trueColor, lastResult.after.width, lastResult.after.height, `After TC · ${lastResult.after.datetime.slice(0, 10)}`),
							rgbPreview$1(lastResult.before.swir, lastResult.before.width, lastResult.before.height, "Before SWIR B12/B8A/B04"),
							rgbPreview$1(lastResult.after.swir, lastResult.after.width, lastResult.after.height, "After SWIR B12/B8A/B04")
						]
					}),
					lastResult.history?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: lastResult.history.map((h) => rgbPreview$1(h.trueColor, h.width, h.height, `History TC · ${h.datetime.slice(0, 10)}`))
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
function daysAgo(n) {
	return (/* @__PURE__ */ new Date(Date.now() - n * 864e5)).toISOString().slice(0, 10);
}
function rgbPreview(b64, w, h) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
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
	});
}
function OrbitStudio() {
	const [claim, setClaim] = (0, import_react.useState)("");
	const [pin, setPin] = (0, import_react.useState)(null);
	const [hits, setHits] = (0, import_react.useState)([]);
	const [finding, setFinding] = (0, import_react.useState)(false);
	const [findNote, setFindNote] = (0, import_react.useState)("");
	const [scanBusy, setScanBusy] = (0, import_react.useState)(false);
	const [scanError, setScanError] = (0, import_react.useState)("");
	const [scan, setScan] = (0, import_react.useState)(null);
	const [checks, setChecks] = (0, import_react.useState)({});
	const [, startTransition] = (0, import_react.useTransition)();
	const after = gibsSafeDate(daysAgo(10));
	const before = gibsSafeDate(daysAgo(24));
	const claimGuess = (0, import_react.useMemo)(() => guessFromClaim(claim), [claim]);
	const links = pin ? imageryLinks(pin.lat, pin.lon, 14, after) : [];
	const layer = GIBS_LAYERS[0];
	async function findPlace() {
		setFinding(true);
		setFindNote("");
		setScan(null);
		setScanError("");
		setChecks({});
		try {
			const coord = parseCoord(claim);
			if (coord) {
				const p = {
					name: `${coord.lat.toFixed(4)}, ${coord.lon.toFixed(4)}`,
					...coord
				};
				setHits([p]);
				setPin(p);
				return;
			}
			const local = geocodePlace(claim);
			let remote = [];
			try {
				remote = await searchPlaces({ data: { q: claim } });
			} catch {
				remote = await geocodePlacesClient(claim).catch(() => []);
			}
			const merged = [];
			if (local) merged.push({
				name: local.name,
				lat: local.lat,
				lon: local.lon
			});
			for (const h of remote.slice(0, 6)) {
				if (merged.some((m) => Math.abs(m.lat - h.lat) < .015 && Math.abs(m.lon - h.lon) < .015)) continue;
				merged.push({
					name: h.name || h.label,
					lat: h.lat,
					lon: h.lon
				});
			}
			setHits(merged);
			setPin(merged[0] ?? null);
			if (!merged.length) setFindNote("No place hit — try a city, landmark, or lat, lon.");
		} finally {
			setFinding(false);
		}
	}
	async function runScan() {
		if (!pin) return;
		setScanBusy(true);
		setScanError("");
		setScan(null);
		try {
			const result = await runSatelliteAnalysis({ data: {
				lon: pin.lon,
				lat: pin.lat,
				sizeKm: 4,
				before,
				after,
				windowDays: 12,
				maxCloud: 45
			} });
			startTransition(() => setScan(result));
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Scan failed";
			setScanError(/unauth/i.test(msg) ? "Sign in to run Sentinel auto-scan." : msg);
		} finally {
			setScanBusy(false);
		}
	}
	const checked = Object.values(checks).filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "orbit-shell min-h-dvh text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "orbit-header border-b border-border px-4 py-4 md:px-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-[11px] tracking-[0.22em] text-orbit-amber uppercase",
						children: "ORBIT"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold tracking-tight md:text-3xl",
						children: "Find the place. Scan the change. Guess what it is."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-xl text-sm text-muted",
						children: "Claim → pin → SWIR/dNBR pipeline + pending-imagery queue. Only real visible change."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/go",
						className: "inline-flex h-10 items-center rounded-md border border-border bg-raised px-3 text-sm",
						children: "Phone layout"
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-3xl space-y-5 px-4 py-5 md:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "size-4 text-orbit-amber" }), "1 · Event / claim"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-28 w-full rounded-md border border-border bg-bg p-3 text-sm",
							placeholder: "e.g. new berms and vehicle park west of El Fasher after shelling…",
							value: claim,
							onChange: (e) => setClaim(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap items-center gap-2 text-xs text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded border border-border px-2 py-1 font-mono text-orbit-sky",
								children: ["guess · ", claimGuess.label]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: claimGuess.why })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: finding || !claim.trim(),
							onClick: () => void findPlace(),
							className: "mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-orbit-amber px-4 text-sm font-medium text-orbit-ink disabled:opacity-40",
							children: [finding ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }), "Find where"]
						}),
						findNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: findNote
						}) : null
					]
				}),
				hits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4 text-orbit-amber" }), "2 · Place"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: hits.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setPin(h);
								setScan(null);
								setChecks({});
							},
							className: cn("flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm", pin?.lat === h.lat && pin?.lon === h.lon ? "border-orbit-amber/50 bg-raised" : "border-border hover:border-orbit-amber/30"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [h.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-2 font-mono text-[11px] text-subtle",
								children: [
									h.lat.toFixed(3),
									", ",
									h.lon.toFixed(3)
								]
							})] })
						}) }, `${h.name}-${h.lat}`))
					})]
				}) : null,
				pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radar, { className: "size-4 text-orbit-amber" }), "3 · Imagery at pin"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-[11px] text-subtle",
								children: ["GIBS · ", after]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitBrowseMap, {
							lat: pin.lat,
							lon: pin.lon,
							date: after,
							layer,
							className: "h-[38vh] min-h-[220px] w-full overflow-hidden rounded-md border border-border"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid gap-2 sm:grid-cols-2",
							children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: l.href,
								target: "_blank",
								rel: "noreferrer",
								className: "flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm",
								children: [l.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 text-subtle" })]
							}, l.label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: scanBusy,
							onClick: () => void runScan(),
							className: "mt-4 inline-flex h-11 items-center gap-2 rounded-md border border-orbit-amber/40 bg-raised px-4 text-sm font-medium text-fg disabled:opacity-40",
							children: [scanBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-orbit-amber" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, { className: "size-4 text-orbit-amber" }), scanBusy ? "Scanning Sentinel-2 pair…" : "Auto-scan change (S2)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-muted",
							children: [
								"Pair window ≈ ",
								before,
								" → ",
								after,
								", 4 km chip, cloud < 45%. Classical Δ — not a strike call."
							]
						}),
						scanError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-damage",
							children: scanError
						}) : null
					]
				}) : null,
				scan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center gap-2 text-sm font-medium",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, { className: "size-4 text-orbit-amber" }),
								"4 · Auto-scan · ",
								scan.candidates.length,
								" blobs"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								"Valid land ",
								(scan.validFraction * 100).toFixed(0),
								"% · changed",
								" ",
								(scan.changedFraction * 100).toFixed(1),
								"% · scenes ",
								scan.before.id.slice(0, 28),
								"… →",
								" ",
								scan.after.id.slice(0, 28),
								"…"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 font-mono text-[10px] text-subtle uppercase",
								children: "Before"
							}), rgbPreview(scan.before.rgb, scan.width, scan.height)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 font-mono text-[10px] text-subtle uppercase",
								children: "After"
							}), rgbPreview(scan.after.rgb, scan.width, scan.height)] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							children: scan.candidates.slice(0, 8).map((c, i) => {
								const g = guessForChange(claim, c.score, c.pixels);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-md border border-border bg-raised/50 px-3 py-2.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium text-fg",
											children: [
												"#",
												i + 1,
												" · ",
												g.label
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono text-[11px] text-subtle",
											children: [
												"Δ",
												c.score,
												" · ",
												c.pixels,
												"px · ",
												g.confidence
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted",
										children: g.why
									})]
								}, `${c.x}-${c.y}-${i}`);
							})
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitPipeline, {
					claim,
					pin
				}),
				pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "size-4 text-orbit-amber" }), "6 · Confirm"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-[11px] text-subtle",
							children: [
								checked,
								"/",
								PAD_CONFIRM_CHECKLIST.length
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: PAD_CONFIRM_CHECKLIST.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex cursor-pointer items-start gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mt-1",
								checked: !!checks[i],
								onChange: () => setChecks((c) => ({
									...c,
									[i]: !c[i]
								}))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: checks[i] ? "text-muted line-through" : "",
								children: line
							})]
						}) }, line))
					})]
				}) : null
			]
		})]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitStudio, {});
}
//#endregion
export { Home as component };
