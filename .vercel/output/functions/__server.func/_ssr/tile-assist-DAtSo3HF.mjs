import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { o as GAZETTEER } from "./osint-B1ZpZiMj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tile-assist-DAtSo3HF.js
function guessPlacesFromClaim(text) {
	const hay = text.toLowerCase();
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const g of GAZETTEER) {
		const keys = [g.name, ...g.aliases].map((a) => a.toLowerCase());
		let bestIdx = -1;
		let bestKey = "";
		for (const k of keys) {
			if (k.length < 3) continue;
			const m = new RegExp(`(?:^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:[^a-z0-9]|$)`, "i").exec(hay);
			if (!m || m.index == null) continue;
			if (bestIdx < 0 || m.index < bestIdx) {
				bestIdx = m.index;
				bestKey = k;
			}
		}
		if (bestIdx < 0) continue;
		const id = g.name.toLowerCase();
		if (seen.has(id)) continue;
		seen.add(id);
		out.push({
			name: g.name,
			lat: g.lat,
			lon: g.lon,
			precise: g.precise,
			why: `Matched “${bestKey}” in the claim`,
			idx: bestIdx
		});
	}
	return out.sort((a, b) => a.idx - b.idx || Number(b.precise) - Number(a.precise)).slice(0, 8).map(({ idx: _idx, ...g }) => g);
}
/** Gather FIRMS + news + archive near a point — for "can this claim be confirmed?" */
var extractPlacesAssist_createServerFn_handler = createServerRpc({
	id: "a067800715f552e0f66db8a23b493aed4d2331e45452b1404b93764335784aec",
	name: "extractPlacesAssist",
	filename: "src/lib/tile-assist.ts"
}, (opts) => extractPlacesAssist.__executeServer(opts));
var extractPlacesAssist = createServerFn({ method: "POST" }).validator((input) => input).handler(extractPlacesAssist_createServerFn_handler, async ({ data }) => {
	const local = guessPlacesFromClaim(data.text).map((g) => g.name);
	if (local.length) return {
		ok: true,
		names: local
	};
	if (data.text.trim().length < 24) return {
		ok: false,
		names: [],
		error: "Paste a fuller claim or a place name"
	};
	return {
		ok: true,
		names: local,
		error: local.length ? void 0 : "No gazetteer match — try a place name (Nyala, Gondar, Asosa…)"
	};
});
//#endregion
export { extractPlacesAssist_createServerFn_handler };
