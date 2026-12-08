import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { guardCostly } from "@/lib/server-guard";

/** User-triggered Grok read of a pin + claim — capped, no auto-fire. */
export const briefOrbitPin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((data: {
    claim: string;
    place: string;
    lat: number;
    lon: number;
    guess: string;
    changeCount: number;
  }) => ({
    claim: String(data?.claim ?? "").slice(0, 800),
    place: String(data?.place ?? "").slice(0, 120),
    lat: Number(data?.lat),
    lon: Number(data?.lon),
    guess: String(data?.guess ?? "").slice(0, 120),
    changeCount: Math.max(0, Math.min(30, Number(data?.changeCount) || 0)),
  }))
  .handler(async ({ data }) => {
    guardCostly("orbit-brief", 6, 60_000);
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return {
        ok: false as const,
        text: "AI brief unavailable here — use the checklist and imagery links.",
      };
    }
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
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "grok-4.5",
        temperature: 0.2,
        max_tokens: 420,
        messages: [
          { role: "system", content: "Concise OSINT imagery helper. Hedge uncertainty." },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!res.ok) {
      return { ok: false as const, text: `AI brief failed (HTTP ${res.status}).` };
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = json.choices?.[0]?.message?.content?.trim();
    if (!text) return { ok: false as const, text: "AI brief returned empty." };
    return { ok: true as const, text };
  });
