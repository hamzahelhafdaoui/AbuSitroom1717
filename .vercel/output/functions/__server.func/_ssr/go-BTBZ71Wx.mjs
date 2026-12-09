import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as geocodePlace, d as imageryLinks, f as parseCoord, i as cn, m as searchPlaces, n as PAD_CONFIRM_CHECKLIST, o as geocodePlacesClient, p as runSatelliteAnalysis, r as UserButton, s as gibsSafeDate, u as guessFromClaim } from "./utils-eA5AAgE6.mjs";
import { c as ExternalLink, i as ScanSearch, o as MapPin, r as Share2, s as LoaderCircle } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/go-BTBZ71Wx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function daysAgo(n) {
	return (/* @__PURE__ */ new Date(Date.now() - n * 864e5)).toISOString().slice(0, 10);
}
function MobileFindApp() {
	const [claim, setClaim] = (0, import_react.useState)("");
	const [pin, setPin] = (0, import_react.useState)(null);
	const [hits, setHits] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [scanBusy, setScanBusy] = (0, import_react.useState)(false);
	const [scanNote, setScanNote] = (0, import_react.useState)("");
	const [checks, setChecks] = (0, import_react.useState)({});
	const guess = (0, import_react.useMemo)(() => guessFromClaim(claim), [claim]);
	const links = pin ? imageryLinks(pin.lat, pin.lon, 14) : [];
	const checked = Object.values(checks).filter(Boolean).length;
	async function find() {
		setBusy(true);
		setScanNote("");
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
			let remote = await searchPlaces({ data: { q: claim } }).catch(() => geocodePlacesClient(claim).catch(() => []));
			const merged = [];
			if (local) merged.push({
				name: local.name,
				lat: local.lat,
				lon: local.lon
			});
			for (const h of remote.slice(0, 5)) {
				if (merged.some((m) => Math.abs(m.lat - h.lat) < .015 && Math.abs(m.lon - h.lon) < .015)) continue;
				merged.push({
					name: h.name || h.label,
					lat: h.lat,
					lon: h.lon
				});
			}
			setHits(merged);
			setPin(merged[0] ?? null);
			if (!merged.length) setScanNote("No place hit.");
		} finally {
			setBusy(false);
		}
	}
	async function scan() {
		if (!pin) return;
		setScanBusy(true);
		setScanNote("");
		try {
			const after = gibsSafeDate(daysAgo(10));
			const before = gibsSafeDate(daysAgo(24));
			const r = await runSatelliteAnalysis({ data: {
				lon: pin.lon,
				lat: pin.lat,
				sizeKm: 4,
				before,
				after,
				windowDays: 12,
				maxCloud: 45
			} });
			setScanNote(`${r.candidates.length} change blobs · ${(r.changedFraction * 100).toFixed(1)}% changed · guess ${guess.label}`);
		} catch (err) {
			setScanNote(err instanceof Error ? err.message : "Scan failed");
		} finally {
			setScanBusy(false);
		}
	}
	async function share() {
		if (!pin) return;
		const text = `${pin.name}\n${pin.lat.toFixed(5)}, ${pin.lon.toFixed(5)}\n${guess.label}\n${links[0]?.href ?? ""}`;
		try {
			if (navigator.share) await navigator.share({
				title: "ORBIT pin",
				text
			});
			else await navigator.clipboard.writeText(text);
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "orbit-shell mx-auto min-h-dvh max-w-lg px-4 py-5 text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "font-mono text-[11px] tracking-[0.2em] text-orbit-amber uppercase",
						children: "ORBIT"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display mt-1 text-2xl font-semibold",
						children: "Find · scan · guess"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Same hunt, phone layout. No sitroom extras."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: "mt-4 min-h-24 w-full rounded-lg border border-border bg-surface p-3 text-sm",
				placeholder: "Paste a claim…",
				value: claim,
				onChange: (e) => setClaim(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 font-mono text-[11px] text-orbit-sky",
				children: ["guess · ", guess.label]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: busy || !claim.trim(),
				onClick: () => void find(),
				className: "mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-orbit-amber text-sm font-medium text-orbit-ink disabled:opacity-40",
				children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }), "Find where"]
			}),
			hits.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: hits.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPin(h),
					className: cn("w-full rounded-md border px-3 py-2.5 text-left text-sm", pin?.lat === h.lat ? "border-orbit-amber/50 bg-raised" : "border-border"),
					children: h.name
				}) }, `${h.name}-${h.lat}`))
			}) : null,
			pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-xs text-subtle",
						children: [
							pin.name,
							" · ",
							pin.lat.toFixed(4),
							", ",
							pin.lon.toFixed(4)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2",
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
						onClick: () => void scan(),
						className: "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-orbit-amber/40 bg-raised text-sm disabled:opacity-40",
						children: [scanBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, { className: "size-4" }), "Auto-scan change"]
					}),
					scanNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: scanNote
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void share(),
						className: "inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" }), "Share pin"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex justify-between font-mono text-[11px] text-subtle",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Checklist" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								checked,
								"/",
								PAD_CONFIRM_CHECKLIST.length
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: PAD_CONFIRM_CHECKLIST.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-2 text-sm",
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
					})
				]
			}) : null
		]
	});
}
function GoPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileFindApp, {});
}
//#endregion
export { GoPage as component };
