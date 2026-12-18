import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { l as imageryLinks } from "./osint-C1__TnYd.mjs";
import { m as padBbox } from "./control-bKsyImHS.mjs";
import { A as ExternalLink, C as MapPin, I as ChevronRight, R as Check, c as Search, s as Share2, u as Satellite } from "../_libs/lucide-react.mjs";
import { n as cn, u as snapshotUrl } from "./utils-D5izKJMm.mjs";
import { c as PAD_CONFIRM_CHECKLIST, f as guessPlacesFromClaim, m as placeNear, p as packTileArea } from "./tile-assist-CwmmzHwO.mjs";
import { n as parseCoord, t as geocodePlacesClient } from "./geocode-D5C35alU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/go-BHn4l_D-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function daysAgo(n) {
	const d = /* @__PURE__ */ new Date();
	d.setUTCDate(d.getUTCDate() - n);
	return d.toISOString().slice(0, 10);
}
function BrowseShot({ lat, lon, date }) {
	const [bad, setBad] = (0, import_react.useState)(false);
	const bbox = padBbox(lat, lon, .05);
	(0, import_react.useEffect)(() => {
		setBad(false);
	}, [
		lat,
		lon,
		date
	]);
	if (bad) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex aspect-[4/3] items-center justify-center rounded-xl border border-border bg-raised px-4 text-center text-sm text-subtle",
		children: [
			"No clear Sentinel-2 browse for ",
			date,
			". Open Copernicus for another day."
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: snapshotUrl(date, bbox, "HLS_S30_Nadir_BRDF_Adjusted_Reflectance", 640),
		alt: `Satellite browse near ${lat.toFixed(3)}, ${lon.toFixed(3)}`,
		className: "aspect-[4/3] w-full rounded-xl object-cover outline outline-1 -outline-offset-1 outline-fg/10",
		onError: () => setBad(true)
	});
}
function MobileFindApp() {
	const [claim, setClaim] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)(null);
	const [guesses, setGuesses] = (0, import_react.useState)([]);
	const [extra, setExtra] = (0, import_react.useState)([]);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const [checked, setChecked] = (0, import_react.useState)({});
	const [shareNote, setShareNote] = (0, import_react.useState)(null);
	const date = daysAgo(4);
	const area = picked ? packTileArea({
		hit: {
			lat: picked.lat,
			lon: picked.lon,
			title: picked.name
		},
		firms: [],
		news: null,
		gdelt: [],
		customReports: [],
		date
	}) : null;
	const links = picked ? imageryLinks(picked.lat, picked.lon, 14, date) : [];
	const copernicus = links.find((l) => /copernicus/i.test(l.label)) ?? links[0];
	function pick(p) {
		setPicked(p);
		setChecked({});
		setErr(null);
	}
	async function runFind() {
		const text = claim.trim();
		if (!text) {
			setErr("Paste a claim or type a place");
			return;
		}
		setBusy(true);
		setErr(null);
		setExtra([]);
		try {
			const coord = parseCoord(text);
			if (coord) {
				const g = {
					name: placeNear(coord.lat, coord.lon),
					lat: coord.lat,
					lon: coord.lon,
					precise: true,
					why: "Parsed coordinates"
				};
				setGuesses([g]);
				pick(g);
				return;
			}
			const local = guessPlacesFromClaim(text);
			setGuesses(local);
			if (local[0]) pick({
				name: local[0].name,
				lat: local[0].lat,
				lon: local[0].lon,
				why: local[0].why
			});
			else {
				const q = text.split(/[\n.!?]/)[0].trim().slice(0, 80) || text.slice(0, 80);
				const hits = await geocodePlacesClient(q);
				setExtra(hits.slice(0, 6));
				if (hits[0]) pick({
					name: hits[0].name,
					lat: hits[0].lat,
					lon: hits[0].lon,
					why: hits[0].label
				});
				else setErr("No place match — try Nyala, El Fasher, Gondar…");
			}
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Find failed");
		} finally {
			setBusy(false);
		}
	}
	async function shareHunt() {
		if (!picked) return;
		const url = typeof window !== "undefined" ? window.location.href : "";
		const body = [
			`AHSR Find · ${picked.name}`,
			`${picked.lat.toFixed(4)}, ${picked.lon.toFixed(4)}`,
			copernicus?.href ?? "",
			url
		].filter(Boolean).join("\n");
		try {
			if (navigator.share) {
				await navigator.share({
					title: `Find · ${picked.name}`,
					text: body,
					url
				});
				setShareNote("Shared");
			} else {
				await navigator.clipboard.writeText(body);
				setShareNote("Copied pin + Copernicus");
			}
		} catch {
			setShareNote(null);
		}
		window.setTimeout(() => setShareNote(null), 1800);
	}
	const checkedCount = Object.values(checked).filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mobile-find relative min-h-dvh bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": true,
				className: "pointer-events-none absolute inset-x-0 top-0 h-[42dvh] bg-[radial-gradient(ellipse_at_20%_0%,color-mix(in_oklab,var(--color-accent)_18%,transparent),transparent_55%),linear-gradient(180deg,color-mix(in_oklab,var(--color-raised)_80%,transparent),var(--color-bg))]"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative z-10 flex items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-[10px] tracking-[0.22em] text-accent",
					children: "AHSR · FIND"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-0.5 font-display text-xl font-semibold tracking-tight text-fg",
					children: "Pad hunt"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "inline-flex h-11 items-center rounded-lg border border-border px-3 text-xs text-muted hover:bg-raised hover:text-fg",
					children: "Full sitroom"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "relative z-10 mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pb-[max(6rem,env(safe-area-inset-bottom))] pt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted",
						children: "Paste a report. We pin the place, open latest sat browsers, and hand you a checklist — you write the post."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[10px] tracking-wider text-subtle",
							children: "CLAIM OR PLACE"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: claim,
							onChange: (e) => setClaim(e.target.value),
							rows: 4,
							enterKeyHint: "search",
							placeholder: "Fighting west of Nyala… smoke near El Fasher… or 12.05, 24.88",
							className: "mt-1.5 min-h-[7.5rem] w-full resize-y rounded-xl border border-border bg-surface px-3.5 py-3 text-base leading-relaxed text-fg placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busy,
						onClick: () => void runFind(),
						className: "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-fg shadow-hud transition enabled:active:scale-[0.99] disabled:opacity-60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4" }), busy ? "Hunting…" : "Find place + imagery"]
					}),
					err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-damage",
						children: err
					}) : null,
					guesses.length > 1 || extra.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-[10px] tracking-wider text-subtle",
							children: "MATCHES"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-1.5",
							children: [guesses.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => pick({
									name: g.name,
									lat: g.lat,
									lon: g.lon,
									why: g.why
								}),
								className: cn("flex h-14 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-left", picked?.name === g.name ? "border-accent bg-accent/15" : "border-border bg-surface active:bg-raised"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-medium",
									children: g.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-mono text-[10px] text-subtle",
									children: g.why
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-subtle" })]
							}) }, `${g.name}-${g.lat}`)), extra.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => pick({
									name: h.name,
									lat: h.lat,
									lon: h.lon,
									why: h.label
								}),
								className: "flex h-14 w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3.5 text-left active:bg-raised",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-medium",
									children: h.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-mono text-[10px] text-subtle",
									children: h.label
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-subtle" })]
							}) }, h.id))]
						})]
					}) : null,
					picked && area ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3 rounded-2xl border border-accent/35 bg-accent/10 p-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono text-[10px] tracking-[0.18em] text-accent",
										children: "IMAGERY HUNT"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "mt-0.5 flex items-center gap-1.5 text-lg font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4 text-accent" }), picked.name]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 font-mono text-[11px] tabular-nums text-muted",
										children: [
											picked.lat.toFixed(4),
											", ",
											picked.lon.toFixed(4)
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void shareHunt(),
									className: "inline-flex h-11 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs text-muted active:bg-raised",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" }), shareNote ?? "Share"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrowseShot, {
								lat: picked.lat,
								lon: picked.lon,
								date
							}),
							copernicus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: copernicus.href,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-fg",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Satellite, { className: "size-4" }), "Latest in Copernicus Browser"]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-1.5",
								children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: l.href,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "flex h-12 items-center justify-between rounded-xl border border-border bg-bg/50 px-3.5 text-sm active:bg-raised",
									children: [l.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5 text-subtle" })]
								}, l.label))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-border bg-bg/40 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono text-[10px] tracking-wider text-muted",
										children: "PAD CHECKLIST"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono text-[10px] tabular-nums text-subtle",
										children: [
											checkedCount,
											"/",
											PAD_CONFIRM_CHECKLIST.length
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-1",
									children: PAD_CONFIRM_CHECKLIST.map((line, i) => {
										const on = Boolean(checked[i]);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setChecked((c) => ({
												...c,
												[i]: !c[i]
											})),
											className: cn("flex w-full items-start gap-2.5 rounded-lg px-2 py-2.5 text-left text-[13px] leading-snug", on ? "bg-accent/15 text-fg" : "text-muted active:bg-raised"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border", on ? "border-accent bg-accent text-accent-fg" : "border-border"),
												children: on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "size-3",
													strokeWidth: 3
												}) : null
											}), line]
										}) }, line);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] leading-snug text-subtle",
								children: [
									"Archive near pin: ",
									area.reports.length,
									". Observation only — you write the post."
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-dashed border-border bg-surface/40 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Tips: paste a tweet/claim with a town name, or drop coordinates. Works offline for the theater gazetteer; geocoder needs network for unknown places."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [
								"Nyala",
								"El Fasher",
								"Port Sudan",
								"Kurmuk"
							].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-10 rounded-full border border-border px-3 text-xs text-muted active:bg-raised",
								onClick: () => {
									setClaim(p);
									const local = guessPlacesFromClaim(p);
									if (local[0]) {
										setGuesses(local);
										pick({
											name: local[0].name,
											lat: local[0].lat,
											lon: local[0].lon,
											why: local[0].why
										});
									}
								},
								children: p
							}, p))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pointer-events-none fixed inset-x-0 bottom-2 z-20 text-center font-mono text-[9px] tracking-wider text-subtle",
				children: "DOCUMENTATION ONLY · NO TARGETING"
			})
		]
	});
}
function GoPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileFindApp, {});
}
//#endregion
export { GoPage as component };
