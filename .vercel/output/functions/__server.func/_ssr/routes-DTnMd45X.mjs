import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as createServerFn } from "./ssr.mjs";
import { a as geocodePlace, c as gibsTileUrl, d as imageryLinks, f as parseCoord, i as createSsrRpc, l as guessForChange, m as searchPlaces, n as PAD_CONFIRM_CHECKLIST, o as geocodePlacesClient, p as runSatelliteAnalysis, r as cn, s as gibsSafeDate, t as GIBS_LAYERS, u as guessFromClaim } from "./utils-C-GMGx1y.mjs";
import { a as Radar, c as ExternalLink, i as ScanSearch, l as Crosshair, n as Sparkles, o as MapPin, s as LoaderCircle } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DTnMd45X.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** User-triggered Grok read of a pin + claim — capped, no auto-fire. */
var briefOrbitPin = createServerFn({ method: "POST" }).inputValidator((data) => ({
	claim: String(data?.claim ?? "").slice(0, 800),
	place: String(data?.place ?? "").slice(0, 120),
	lat: Number(data?.lat),
	lon: Number(data?.lon),
	guess: String(data?.guess ?? "").slice(0, 120),
	changeCount: Math.max(0, Math.min(30, Number(data?.changeCount) || 0))
})).handler(createSsrRpc("c1a43822d3e2f6dd1670aefb3847463407aeacbfd8667cf25551d7c5ce80e8ee"));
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
	const [brief, setBrief] = (0, import_react.useState)("");
	const [briefBusy, setBriefBusy] = (0, import_react.useState)(false);
	const [, startTransition] = (0, import_react.useTransition)();
	const after = gibsSafeDate(daysAgo(10));
	const before = gibsSafeDate(daysAgo(24));
	const claimGuess = (0, import_react.useMemo)(() => guessFromClaim(claim), [claim]);
	const links = pin ? imageryLinks(pin.lat, pin.lon, 14) : [];
	const layer = GIBS_LAYERS[0];
	async function findPlace() {
		setFinding(true);
		setFindNote("");
		setScan(null);
		setScanError("");
		setBrief("");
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
			setScanError(err instanceof Error ? err.message : "Scan failed");
		} finally {
			setScanBusy(false);
		}
	}
	async function askBrief() {
		if (!pin) return;
		setBriefBusy(true);
		try {
			const r = await briefOrbitPin({ data: {
				claim,
				place: pin.name,
				lat: pin.lat,
				lon: pin.lon,
				guess: claimGuess.label,
				changeCount: scan?.candidates.length ?? 0
			} });
			setBrief(r.text);
		} catch (err) {
			setBrief(err instanceof Error ? err.message : "Brief failed");
		} finally {
			setBriefBusy(false);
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
						children: "Claim → pin → Sentinel auto-scan → morphology guess. No sitroom clutter."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/go",
					className: "inline-flex h-10 items-center rounded-md border border-border bg-raised px-3 text-sm",
					children: "Phone layout"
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
								setBrief("");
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
				pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border border-border bg-surface/80 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 text-orbit-amber" }), "5 · Confirm / brief"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-[11px] text-subtle",
								children: [
									checked,
									"/",
									PAD_CONFIRM_CHECKLIST.length
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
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
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: briefBusy,
							onClick: () => void askBrief(),
							className: "mt-4 inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm disabled:opacity-40",
							children: [briefBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), "Ask Grok what to look for"]
						}),
						brief ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "mt-3 whitespace-pre-wrap rounded-md border border-border bg-bg p-3 text-xs text-muted",
							children: brief
						}) : null
					]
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
