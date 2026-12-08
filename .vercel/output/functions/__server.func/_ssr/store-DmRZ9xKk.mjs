import { s as SEED_REPORTS, u as reportsToLog } from "./osint-CDKk8cCX.mjs";
import { h as partyToFaction } from "./control-Cuf4j08L.mjs";
import { i as daysAgo } from "./utils-D5izKJMm.mjs";
import { f as REGIONAL_EVENTS, g as gdeltFamily, h as WATCH_BOXES, l as GDELT_ARCHIVE, n as ALERTS, p as SITES, r as ARCHIVE_EVENTS, u as OBSERVATIONS } from "./warroom-data-BOQ284NZ.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store-DmRZ9xKk.js
/** Priors from published stills — compact objects on desert, scorch, apron. */
var DEFAULT_WEIGHTS = {
	none: {
		blobs: -.15,
		hv: -.2,
		edge: -.4,
		exg: 1.2,
		red: -.2,
		delta: -.4,
		meanL: 0,
		bias: .4
	},
	camp: {
		blobs: .22,
		hv: .5,
		edge: .8,
		exg: -1.4,
		red: .1,
		delta: .6,
		meanL: .2,
		bias: -.9
	},
	veh: {
		blobs: .28,
		hv: .3,
		edge: .5,
		exg: -1.2,
		red: 0,
		delta: .3,
		meanL: .15,
		bias: -.8
	},
	berm: {
		blobs: .04,
		hv: 1.6,
		edge: 1.2,
		exg: -.8,
		red: 0,
		delta: .4,
		meanL: 0,
		bias: -.7
	},
	burn: {
		blobs: .02,
		hv: .1,
		edge: .3,
		exg: -1,
		red: 2.4,
		delta: 1.8,
		meanL: .1,
		bias: -.85
	},
	wreck_air: {
		blobs: .12,
		hv: .4,
		edge: .7,
		exg: -.6,
		red: 1.1,
		delta: 1.4,
		meanL: .4,
		bias: -.95
	},
	wreck_bldg: {
		blobs: .05,
		hv: .6,
		edge: .9,
		exg: -.4,
		red: .8,
		delta: 1.6,
		meanL: .2,
		bias: -.9
	},
	cargo: {
		blobs: .18,
		hv: .45,
		edge: .7,
		exg: -1,
		red: 0,
		delta: .7,
		meanL: .35,
		bias: -.75
	}
};
var LR = .04;
function dot(w, x) {
	return w.bias + w.blobs * x.blobs + w.hv * x.hv + w.edge * x.edge + w.exg * x.exg + w.red * x.red + w.delta * x.delta + w.meanL * x.meanL;
}
function predictChip(x, weights = DEFAULT_WEIGHTS) {
	const scores = {};
	let best = "none";
	let bestV = -Infinity;
	Object.keys(weights).forEach((k) => {
		const v = dot(weights[k], x);
		scores[k] = v;
		if (v > bestV) {
			bestV = v;
			best = k;
		}
	});
	return {
		klass: best,
		score: bestV,
		scores
	};
}
function trainChip(weights, x, klass, confirmed) {
	const next = structuredClone(weights);
	const w = next[klass];
	const s = confirmed ? LR : -.04;
	w.blobs += s * x.blobs;
	w.hv += s * x.hv;
	w.edge += s * x.edge;
	w.exg += s * x.exg;
	w.red += s * x.red;
	w.delta += s * x.delta;
	w.meanL += s * x.meanL;
	w.bias += s;
	return next;
}
function modelToKlass(k) {
	if (k === "camp") return "camp_buildup";
	if (k === "veh") return "vehicle_park";
	if (k === "berm") return "earthwork";
	if (k === "burn") return "burn_scar";
	if (k === "wreck_air") return "wreck_air";
	if (k === "wreck_bldg") return "wreck_bldg";
	if (k === "cargo") return "cargo_yard";
	return "unresolved_objects";
}
function featuresFromShape(shape, sm, delta) {
	return {
		blobs: Math.min(shape.blobs, 24),
		hv: shape.hv,
		edge: shape.edge,
		exg: sm.exg,
		red: sm.red,
		delta,
		meanL: sm.meanL
	};
}
function serializeWeights(w) {
	return JSON.stringify({
		version: 1,
		kind: "ahsr-chip-weights",
		weights: w
	}, null, 2);
}
function parseWeights(raw) {
	try {
		const j = JSON.parse(raw);
		if (!j.weights) return null;
		const next = structuredClone(DEFAULT_WEIGHTS);
		Object.keys(DEFAULT_WEIGHTS).forEach((k) => {
			if (j.weights?.[k]) next[k] = {
				...DEFAULT_WEIGHTS[k],
				...j.weights[k]
			};
		});
		return next;
	} catch {
		return null;
	}
}
function siteName(id) {
	if (!id) return void 0;
	return SITES.find((s) => s.id === id)?.name;
}
function seedChangeLog() {
	const rows = ALERTS.map((a) => ({
		id: `log-${a.id}`,
		firstSeen: a.datetime,
		lastSeen: a.datetime,
		title: a.title,
		body: a.negativeEvidence ? `${a.body} Negative evidence: ${a.negativeEvidence}` : a.body,
		siteId: a.siteIds[0],
		siteName: siteName(a.siteIds[0]),
		families: a.families,
		source: "archive",
		confidence: a.confidence,
		lat: a.lat,
		lon: a.lon,
		negative: Boolean(a.negativeEvidence)
	}));
	const covered = new Set(ALERTS.flatMap((a) => a.observationIds));
	for (const o of OBSERVATIONS) {
		if (covered.has(o.id)) continue;
		const site = SITES.find((s) => s.id === o.siteId);
		rows.push({
			id: `log-${o.id}`,
			firstSeen: o.datetime,
			lastSeen: o.datetime,
			title: `${site?.name ?? o.siteId} · ${o.sensor}`,
			body: o.notes,
			siteId: o.siteId,
			siteName: site?.name,
			families: o.indicators,
			source: "archive",
			confidence: o.confidence,
			lat: site?.lat ?? 0,
			lon: site?.lon ?? 0,
			negative: o.indicators.includes("thermal") && site?.kind === "farm"
		});
	}
	const have = new Set(rows.map((r) => r.id));
	for (const e of ARCHIVE_EVENTS) {
		if (have.has(e.id)) continue;
		const name = e.siteName || siteName(e.siteId);
		rows.push({
			...e,
			siteName: name
		});
		have.add(e.id);
	}
	for (const e of reportsToLog(SEED_REPORTS)) {
		if (have.has(e.id)) continue;
		rows.push(e);
		have.add(e.id);
	}
	for (const e of REGIONAL_EVENTS) {
		if (have.has(e.id)) continue;
		rows.push(e);
		have.add(e.id);
	}
	for (const g of GDELT_ARCHIVE) {
		const id = `log-${g.id}`;
		if (have.has(id)) continue;
		rows.push({
			id,
			firstSeen: `${g.date}T00:00:00Z`,
			lastSeen: `${g.date}T00:00:00Z`,
			title: `${g.subtype} · ${g.name}`,
			body: g.notes,
			families: gdeltFamily(g.subtype),
			source: "gdelt",
			confidence: g.source === "archive" ? 2 : 1,
			lat: g.lat,
			lon: g.lon
		});
		have.add(id);
	}
	return sortLog(rows);
}
function sortLog(rows) {
	return [...rows].sort((a, b) => {
		const c = b.firstSeen.localeCompare(a.firstSeen);
		if (c !== 0) return c;
		return b.id.localeCompare(a.id);
	});
}
function firmsIso(acqDate, acqTime) {
	return `${acqDate}T${(acqTime || "0000").padStart(4, "0").slice(0, 2)}:${(acqTime || "0000").padStart(4, "0").slice(2, 4)}:00Z`;
}
function ingestLive(bundle, existing) {
	const byId = new Map(existing.map((e) => [e.id, e]));
	let added = 0;
	const upsert = (entry) => {
		const prev = byId.get(entry.id);
		if (!prev) {
			byId.set(entry.id, entry);
			added += 1;
			return;
		}
		const firstSeen = entry.firstSeen < prev.firstSeen ? entry.firstSeen : prev.firstSeen;
		const lastSeen = entry.lastSeen > prev.lastSeen ? entry.lastSeen : prev.lastSeen;
		byId.set(entry.id, {
			...prev,
			firstSeen,
			lastSeen
		});
	};
	const agSeen = /* @__PURE__ */ new Set();
	for (const t of bundle.firms) {
		const when = firmsIso(t.acqDate, t.acqTime);
		const name = siteName(t.siteId) ?? "unanchored";
		if (t.klass === "agricultural") {
			const dayKey = `log-firms-ag-${t.siteId ?? "none"}-${t.acqDate}`;
			if (agSeen.has(dayKey)) continue;
			agSeen.add(dayKey);
			upsert({
				id: dayKey,
				firstSeen: when,
				lastSeen: when,
				title: `Seasonal / agricultural thermal · ${name}`,
				body: `FIRMS cluster classed agricultural (FRP ${t.frp.toFixed(1)}). Default is harvest or residue burning, not combat. Negative evidence unless a later optical scene shows otherwise.`,
				siteId: t.siteId,
				siteName: siteName(t.siteId),
				families: ["thermal"],
				source: "firms",
				confidence: 2,
				lat: t.lat,
				lon: t.lon,
				negative: true
			});
			continue;
		}
		if (!t.siteId && t.klass === "unknown") continue;
		upsert({
			id: `log-firms-${t.id}`,
			firstSeen: when,
			lastSeen: when,
			title: `Thermal anomaly · ${name}`,
			body: `VIIRS ${t.satellite} FRP ${t.frp.toFixed(1)} · class ${t.klass.replace("_", " ")} · ${t.daynight === "N" ? "night" : "day"}. Thermal anomaly is not a strike. Optical follow-up required.`,
			siteId: t.siteId,
			siteName: siteName(t.siteId),
			families: ["thermal"],
			source: "firms",
			confidence: t.klass === "possible_explosive" ? 2 : 1,
			lat: t.lat,
			lon: t.lon
		});
	}
	for (const v of bundle.vessels ?? []) {
		if (!v.live) continue;
		upsert({
			id: `log-ves-${v.id}`,
			firstSeen: (/* @__PURE__ */ new Date()).toISOString(),
			lastSeen: (/* @__PURE__ */ new Date()).toISOString(),
			title: `Maritime contact · ${v.name}`,
			body: `${v.kind} · dest ${v.destination}. ${v.notes} AIS is a public broadcast, not a cargo claim.`,
			families: ["corridor"],
			source: "vessel",
			confidence: 1,
			lat: v.lat,
			lon: v.lon
		});
	}
	for (const f of bundle.flights) {
		if (!f.relevant) continue;
		upsert({
			id: `log-fl-${f.hex}-${f.firstSeen.slice(0, 13)}`,
			firstSeen: f.firstSeen,
			lastSeen: f.lastSeen,
			title: `${f.typeCode} ${f.hex} · ${f.category}`,
			body: `${f.notes} Nearest: ${f.nearestAirfield}. Category is airframe-typical, not a cargo claim.`,
			families: ["flight"],
			source: "flight",
			confidence: f.confidence,
			lat: f.lat,
			lon: f.lon
		});
	}
	for (const r of bundle.reports) {
		if (!r.date) continue;
		upsert({
			id: `log-${r.id}`,
			firstSeen: `${r.date}T00:00:00Z`,
			lastSeen: `${r.date}T00:00:00Z`,
			title: r.title,
			body: `${r.publisher}. Humanitarian corroboration, not ground truth. ${r.note}`,
			families: ["reporting"],
			source: "report",
			confidence: 2,
			lat: 15.6,
			lon: 32.5
		});
	}
	for (const n of bundle.news) {
		if (!n.date) continue;
		upsert({
			id: `log-${n.id}`,
			firstSeen: n.date,
			lastSeen: n.date,
			title: n.title,
			body: `${n.source}. Google News headline. Named-place geolocation is approximate — not an incident coordinate.`,
			families: ["reporting"],
			source: "report",
			confidence: 1,
			lat: 15.5,
			lon: 32.5
		});
	}
	for (const g of bundle.gdelt ?? []) {
		const when = `${g.date}T00:00:00Z`;
		upsert({
			id: `log-${g.id}`,
			firstSeen: when,
			lastSeen: when,
			title: `${g.subtype} · ${g.name}`,
			body: g.notes,
			families: gdeltFamily(g.subtype),
			source: "gdelt",
			confidence: g.live ? 1 : 2,
			lat: g.lat,
			lon: g.lon
		});
	}
	for (const f of bundle.feeds ?? []) upsert({
		id: `log-${f.id}`,
		firstSeen: f.timestamp,
		lastSeen: f.timestamp,
		title: `${f.channel} · ${f.text.slice(0, 88)}`,
		body: `${f.text.slice(0, 400)} Public Telegram preview. Single-source until corroborated.`,
		families: ["reporting"],
		source: "feed",
		confidence: 1,
		lat: f.lat ?? 15.5,
		lon: f.lon ?? 32.5
	});
	return {
		next: sortLog([...byId.values()]),
		added
	};
}
var LAYERS_OFF = {
	sites: false,
	firms: false,
	flights: false,
	boxes: true,
	gibs: false,
	thermalRaster: false,
	control: false,
	news: false,
	reports: false,
	ai: false,
	gdelt: false,
	osm: false,
	vessels: false,
	corridors: false,
	rsfWatch: false,
	vista: false,
	quakes: false,
	sats: false,
	eonet: false,
	launches: false,
	freight: false,
	grid: false,
	lanes: false,
	conflict: false
};
/** Bump when the quiet-map default should replace a saved "everything on" layout once. */
var LAYER_EPOCH = 4;
function stamp() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function audit(action, target, reason) {
	return {
		id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
		at: stamp(),
		actor: "local-analyst",
		action,
		target,
		reason
	};
}
var defaultReviews = {};
for (const a of ALERTS) if (a.review !== "unreviewed") defaultReviews[a.id] = {
	state: a.review,
	note: a.negativeEvidence || "Seeded review from archive.",
	confidence: a.confidence,
	at: a.datetime
};
var useAppStore = create()(persist((set) => ({
	selectedSiteId: null,
	selectedAlertId: null,
	focusedBoxId: null,
	focusedDetectId: null,
	yardsZoom: false,
	partyFilter: "all",
	kindFilter: "all",
	reviewFilter: "all",
	layers: { ...LAYERS_OFF },
	layerEpoch: LAYER_EPOCH,
	imagery: "s2cloudless",
	date: daysAgo(4),
	compareDate: daysAgo(14),
	swipeOn: false,
	query: "",
	reviews: defaultReviews,
	partyOverrides: {},
	customBoxes: [],
	hiddenBoxIds: [],
	audit: [],
	changeLog: seedChangeLog(),
	lastSweepAt: null,
	helpOpen: false,
	helpSeen: false,
	customReports: [],
	selectedReportId: null,
	addingReport: false,
	rightTab: "queue",
	deskKick: 0,
	hudOn: true,
	detectOn: true,
	look: "none",
	orbitOn: false,
	globeOn: false,
	theaterId: "sdn",
	controlUpdates: [],
	deskCities: null,
	deskZones: null,
	searchPin: null,
	flyTarget: null,
	dateLock: false,
	fuaeLog: [],
	listOrder: "newest",
	modelWeights: DEFAULT_WEIGHTS,
	chipSamples: [],
	setSelectedSite: (id) => set({
		selectedSiteId: id,
		focusedBoxId: null,
		focusedDetectId: null,
		selectedReportId: null
	}),
	setSelectedAlert: (id) => set({ selectedAlertId: id }),
	setFocusedBox: (id) => set({
		focusedBoxId: id,
		focusedDetectId: null,
		selectedSiteId: null,
		selectedAlertId: null
	}),
	setFocusedDetect: (id) => set({
		focusedDetectId: id,
		focusedBoxId: null,
		selectedSiteId: null,
		selectedAlertId: null
	}),
	requestYardsZoom: () => set({
		yardsZoom: true,
		imagery: "hires"
	}),
	clearYardsZoom: () => set({ yardsZoom: false }),
	setPartyFilter: (p) => set({ partyFilter: p }),
	setKindFilter: (k) => set({ kindFilter: k }),
	setReviewFilter: (r) => set({ reviewFilter: r }),
	toggleLayer: (k) => set((s) => ({ layers: {
		...s.layers,
		[k]: !s.layers[k]
	} })),
	setImagery: (i) => set({ imagery: i }),
	setDate: (d) => set({ date: d }),
	setCompareDate: (d) => set({ compareDate: d }),
	setSwipeOn: (v) => set({ swipeOn: v }),
	setQuery: (q) => set({ query: q }),
	reviewAlert: (id, state, note, confidence) => set((s) => {
		const alert = ALERTS.find((a) => a.id === id);
		const nextUpdates = [...s.controlUpdates];
		if (state === "confirmed" && alert && alert.families.includes("corridor")) nextUpdates.unshift({
			id: `cu-${id}`,
			lat: alert.lat,
			lon: alert.lon,
			faction: "contested",
			date: stamp().slice(0, 10),
			label: alert.title,
			source: "analyst-confirmed queue"
		});
		return {
			reviews: {
				...s.reviews,
				[id]: {
					state,
					note,
					confidence,
					at: stamp()
				}
			},
			controlUpdates: nextUpdates.slice(0, 80),
			audit: [audit("review-alert", id, `${state} · c${confidence} · ${note || "no note"}`), ...s.audit].slice(0, 200)
		};
	}),
	overrideParty: (siteId, party, reason) => set((s) => ({
		partyOverrides: {
			...s.partyOverrides,
			[siteId]: {
				party,
				reason,
				at: stamp()
			}
		},
		audit: [audit("party-label", siteId, `${party} · ${reason}`), ...s.audit].slice(0, 200)
	})),
	pushAudit: (action, target, reason) => set((s) => ({ audit: [audit(action, target, reason), ...s.audit].slice(0, 200) })),
	addBox: (box) => set((s) => ({
		customBoxes: [...s.customBoxes, box],
		audit: [audit("watchbox-add", box.id, box.name), ...s.audit].slice(0, 200)
	})),
	removeBox: (id) => set((s) => ({
		customBoxes: s.customBoxes.filter((b) => b.id !== id),
		audit: [audit("watchbox-remove", id, "removed custom box"), ...s.audit].slice(0, 200)
	})),
	hideDefaultBox: (id) => set((s) => ({
		hiddenBoxIds: [...s.hiddenBoxIds, id],
		audit: [audit("watchbox-hide", id, "hid default box"), ...s.audit].slice(0, 200)
	})),
	replaceLog: (rows) => set({ changeLog: sortLog(rows) }),
	setLastSweepAt: (iso) => set({ lastSweepAt: iso }),
	setHelpOpen: (v) => set(v ? { helpOpen: true } : {
		helpOpen: false,
		helpSeen: true
	}),
	addReport: (r) => set((s) => {
		const faction = r.category === "control-change" ? partyToFaction(r.party) : null;
		const controlUpdates = faction ? [{
			id: `cu-${r.id}`,
			lat: r.lat,
			lon: r.lon,
			faction,
			date: r.date,
			label: r.title,
			source: r.sourceLabel
		}, ...s.controlUpdates].slice(0, 80) : s.controlUpdates;
		return {
			customReports: [r, ...s.customReports],
			selectedReportId: r.id,
			addingReport: false,
			rightTab: "reports",
			controlUpdates,
			audit: [audit("report-add", r.id, r.title), ...s.audit].slice(0, 200)
		};
	}),
	setSelectedReport: (id) => set({
		selectedReportId: id,
		selectedSiteId: null,
		selectedAlertId: null,
		addingReport: false,
		rightTab: "reports"
	}),
	setAddingReport: (v) => set({
		addingReport: v,
		selectedReportId: null,
		rightTab: "reports"
	}),
	setRightTab: (t) => set({
		rightTab: t,
		addingReport: false
	}),
	kickDesk: () => set((s) => ({ deskKick: s.deskKick + 1 })),
	setHudOn: (hudOn) => set({ hudOn }),
	setDetectOn: (detectOn) => set({ detectOn }),
	setLook: (look) => set((s) => ({
		look,
		hudOn: look === "none" ? s.hudOn : true
	})),
	setOrbitOn: (orbitOn) => set({ orbitOn }),
	setGlobeOn: (globeOn) => set({ globeOn }),
	setTheater: (theaterId) => set({ theaterId }),
	addControlUpdate: (u) => set((s) => ({ controlUpdates: [u, ...s.controlUpdates].slice(0, 80) })),
	setDeskCities: (deskCities) => set({ deskCities }),
	setDeskZones: (deskZones) => set({ deskZones }),
	setSearchPin: (searchPin) => set({ searchPin }),
	setFlyTarget: (flyTarget) => set((s) => {
		if (!flyTarget) return { flyTarget: null };
		const day = flyTarget.date?.slice(0, 10);
		const dated = day && /^\d{4}-\d{2}-\d{2}$/.test(day);
		const next = {
			flyTarget,
			selectedSiteId: null,
			orbitOn: false,
			globeOn: Boolean(flyTarget.inspect) || flyTarget.zoom >= 11 ? false : s.globeOn
		};
		if (typeof window !== "undefined") queueMicrotask(() => window.dispatchEvent(new CustomEvent("ahsr-slew-to", { detail: {
			lon: flyTarget.lon,
			lat: flyTarget.lat,
			zoom: flyTarget.zoom,
			label: flyTarget.label,
			date: dated ? day : void 0,
			flat: flyTarget.flat || void 0
		} })));
		return next;
	}),
	setDateLock: (dateLock) => set({ dateLock }),
	ingestFuae: (rows) => set((s) => {
		if (!rows.length && s.fuaeLog.length) return s;
		const map = new Map(s.fuaeLog.map((r) => [r.id, r]));
		for (const row of rows) {
			const prev = map.get(row.id);
			map.set(row.id, prev ? {
				...prev,
				...row,
				firstSeen: prev.firstSeen,
				lastSeen: row.lastSeen
			} : row);
		}
		return { fuaeLog: [...map.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen)).slice(0, 200) };
	}),
	setListOrder: (listOrder) => set({ listOrder }),
	trainModel: (features, klass, confirmed) => set((s) => {
		let modelWeights = trainChip(s.modelWeights, features, klass, confirmed);
		if (!confirmed && klass !== "none") modelWeights = trainChip(modelWeights, features, "none", true);
		return {
			modelWeights,
			chipSamples: [{
				features,
				klass: confirmed ? klass : "none",
				label: confirmed ? 1 : 0,
				at: (/* @__PURE__ */ new Date()).toISOString()
			}, ...s.chipSamples].slice(0, 400),
			audit: [audit("chip-train", confirmed ? klass : "none", confirmed ? "confirm" : "reject"), ...s.audit].slice(0, 200)
		};
	}),
	setModelWeights: (modelWeights) => set({ modelWeights })
}), {
	name: "ahsr-sudan-v2",
	partialize: (s) => ({
		reviews: s.reviews,
		partyOverrides: s.partyOverrides,
		customBoxes: s.customBoxes,
		hiddenBoxIds: s.hiddenBoxIds,
		audit: s.audit,
		imagery: s.imagery,
		changeLog: s.changeLog,
		lastSweepAt: s.lastSweepAt,
		helpSeen: s.helpSeen,
		customReports: s.customReports,
		hudOn: s.hudOn,
		detectOn: s.detectOn,
		theaterId: s.theaterId,
		controlUpdates: s.controlUpdates,
		dateLock: s.dateLock,
		fuaeLog: s.fuaeLog,
		listOrder: s.listOrder,
		modelWeights: s.modelWeights,
		chipSamples: s.chipSamples,
		look: s.look,
		globeOn: s.globeOn,
		layers: s.layers,
		layerEpoch: s.layerEpoch
	}),
	merge: (persisted, current) => {
		const p = persisted ?? {};
		const seeded = seedChangeLog();
		const have = new Map((p.changeLog ?? []).map((e) => [e.id, e]));
		for (const row of seeded) if (!have.has(row.id)) have.set(row.id, row);
		return {
			...current,
			...p,
			changeLog: sortLog([...have.values()]),
			layers: (p.layerEpoch ?? 0) >= LAYER_EPOCH ? {
				...LAYERS_OFF,
				...p.layers ?? {}
			} : { ...LAYERS_OFF },
			layerEpoch: LAYER_EPOCH,
			controlUpdates: p.controlUpdates ?? [],
			fuaeLog: p.fuaeLog ?? [],
			listOrder: p.listOrder === "oldest" ? "oldest" : "newest",
			modelWeights: p.modelWeights ?? DEFAULT_WEIGHTS,
			chipSamples: Array.isArray(p.chipSamples) ? p.chipSamples.slice(0, 400) : [],
			look: p.look === "crt" || p.look === "nvg" || p.look === "flir" || p.look === "noir" || p.look === "snow" ? p.look : "none",
			globeOn: Boolean(p.globeOn),
			helpSeen: Boolean(p.helpSeen) || p.helpOpen === false
		};
	}
}));
function useVisibleBoxes() {
	const custom = useAppStore((s) => s.customBoxes);
	const hidden = useAppStore((s) => s.hiddenBoxIds);
	return [...WATCH_BOXES.filter((b) => !hidden.includes(b.id)), ...custom];
}
//#endregion
export { parseWeights as a, useAppStore as c, modelToKlass as i, useVisibleBoxes as l, featuresFromShape as n, predictChip as o, ingestLive as r, serializeWeights as s, DEFAULT_WEIGHTS as t };
