import { t as createServerFn } from "./ssr.mjs";
import { n as guardCostly, t as createServerRpc } from "./server-guard-DKAlOs6O.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/orbit-brief-B-_Lv3E1.js
/** User-triggered Grok read of a pin + claim — capped, no auto-fire. */
var briefOrbitPin_createServerFn_handler = createServerRpc({
	id: "c1a43822d3e2f6dd1670aefb3847463407aeacbfd8667cf25551d7c5ce80e8ee",
	name: "briefOrbitPin",
	filename: "src/lib/orbit-brief.ts"
}, (opts) => briefOrbitPin.__executeServer(opts));
var briefOrbitPin = createServerFn({ method: "POST" }).inputValidator((data) => ({
	claim: String(data?.claim ?? "").slice(0, 800),
	place: String(data?.place ?? "").slice(0, 120),
	lat: Number(data?.lat),
	lon: Number(data?.lon),
	guess: String(data?.guess ?? "").slice(0, 120),
	changeCount: Math.max(0, Math.min(30, Number(data?.changeCount) || 0))
})).handler(briefOrbitPin_createServerFn_handler, async ({ data }) => {
	guardCostly("orbit-brief", 6, 6e4);
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		text: "AI brief unavailable here — use the checklist and imagery links."
	};
	const prompt = `You are an OSINT imagery assistant. Be cautious. Never claim certainty.
Claim: ${data.claim || "(none)"}
Place: ${data.place} (${data.lat.toFixed(4)}, ${data.lon.toFixed(4)})
Heuristic guess: ${data.guess}
Auto-scan change blobs: ${data.changeCount}

In ≤5 short bullets: what to look for on Sentinel-2 / Copernicus at this pin, what the guess might mean, and what would falsify it. No targeting advice.`;
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			model: "grok-4.5",
			temperature: .2,
			max_tokens: 420,
			messages: [{
				role: "system",
				content: "Concise OSINT imagery helper. Hedge uncertainty."
			}, {
				role: "user",
				content: prompt
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		text: `AI brief failed (HTTP ${res.status}).`
	};
	const text = (await res.json()).choices?.[0]?.message?.content?.trim();
	if (!text) return {
		ok: false,
		text: "AI brief returned empty."
	};
	return {
		ok: true,
		text
	};
});
//#endregion
export { briefOrbitPin_createServerFn_handler };
