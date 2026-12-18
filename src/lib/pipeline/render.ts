import type { BandCube } from "./cog.ts";
import { eitherBadMask } from "./scl.ts";
import type { ChangeCueBox } from "./types.ts";

function stack3(b: BandCube, keys: ("B02" | "B03" | "B04" | "B8A" | "B12")[]) {
  const n = b.width * b.height;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3] = b[keys[0]!][i]!;
    out[i * 3 + 1] = b[keys[1]!][i]!;
    out[i * 3 + 2] = b[keys[2]!][i]!;
  }
  return out;
}

function percentile(sorted: Float32Array, p: number) {
  if (!sorted.length) return 0;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * (sorted.length - 1))));
  return sorted[i]!;
}

/** Shared stretch across all scenes for comparable dates. */
export function sharedStretch(
  scenes: BandCube[],
  keys: ("B02" | "B03" | "B04" | "B8A" | "B12")[],
  loP = 1,
  hiP = 99.5,
): { lo: [number, number, number]; hi: [number, number, number] } {
  const channels: number[][] = [[], [], []];
  for (const s of scenes) {
    const st = stack3(s, keys);
    for (let i = 0; i < s.width * s.height; i++) {
      for (let c = 0; c < 3; c++) {
        const v = st[i * 3 + c]!;
        if (v > 0) channels[c]!.push(v);
      }
    }
  }
  const lo: [number, number, number] = [0, 0, 0];
  const hi: [number, number, number] = [1, 1, 1];
  for (let c = 0; c < 3; c++) {
    const arr = Float32Array.from(channels[c]!.sort((a, b) => a - b));
    lo[c] = percentile(arr, loP);
    hi[c] = Math.max(lo[c]! + 1e-6, percentile(arr, hiP));
  }
  return { lo, hi };
}

export function renderRgb(
  b: BandCube,
  keys: ("B02" | "B03" | "B04" | "B8A" | "B12")[],
  lo: [number, number, number],
  hi: [number, number, number],
  gamma = 0.8,
): Uint8Array {
  const n = b.width * b.height;
  const st = stack3(b, keys);
  const out = new Uint8Array(n * 3);
  const isTc = keys[0] === "B04";
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      let v = (st[i * 3 + c]! - lo[c]!) / (hi[c]! - lo[c]! + 1e-9);
      v = Math.min(1, Math.max(0, v));
      if (isTc) v = v ** gamma;
      out[i * 3 + c] = Math.round(v * 255);
    }
  }
  return out;
}

export function trueColorKeys(): ("B04" | "B03" | "B02")[] {
  return ["B04", "B03", "B02"];
}

export function swirKeys(): ("B12" | "B8A" | "B04")[] {
  return ["B12", "B8A", "B04"];
}

function nbr(b: BandCube, i: number) {
  const n = b.B8A[i]!;
  const s = b.B12[i]!;
  return (n - s) / (n + s + 1e-6);
}

/** dNBR + brightness delta → 200 m block cues (guide §5.5). */
export function changeCues(
  before: BandCube,
  after: BandCube,
  blockPx = 20,
  minPx = 15,
): ChangeCueBox[] {
  const w = Math.min(before.width, after.width);
  const h = Math.min(before.height, after.height);
  const bad = eitherBadMask(before.SCL, after.SCL);
  const m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * before.width + x;
      const j = y * after.width + x;
      if (bad[i] || bad[j]) continue;
      const dn = nbr(before, i) - nbr(after, j);
      const db = after.B04[j]! - before.B04[i]!;
      if (dn > 0.15 || db > 0.08) m[y * w + x] = 1;
    }
  }
  const B = blockPx;
  const H = Math.floor(h / B);
  const W = Math.floor(w / B);
  const C = Math.floor(w / 2);
  const out: ChangeCueBox[] = [];
  for (let by = 0; by < H; by++) {
    for (let bx = 0; bx < W; bx++) {
      let px = 0;
      for (let yy = 0; yy < B; yy++) {
        for (let xx = 0; xx < B; xx++) {
          px += m[(by * B + yy) * w + (bx * B + xx)]!;
        }
      }
      if (px >= minPx) {
        out.push({
          px,
          dxMEast: Math.round(((bx + 0.5) * B - C) * 10),
          dyMNorth: Math.round((C - (by + 0.5) * B) * 10),
        });
      }
    }
  }
  return out.sort((a, b) => b.px - a.px).slice(0, 20);
}

export function packRgbBase64(rgb: Uint8Array): string {
  return Buffer.from(rgb).toString("base64");
}

/** Rule-based triage when VLM unavailable — only surfaces strong geometric cues. */
export function ruleTriage(
  cues: ChangeCueBox[],
  eventType: string,
  leadText: string,
): { find: boolean; category: string; whatChanged: string; confidence: 1 | 2 | 3 } {
  if (!cues.length) {
    return {
      find: false,
      category: "",
      whatChanged: "",
      confidence: 1,
    };
  }
  const top = cues[0]!;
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
    confidence: top.px >= 40 ? 2 : 1,
  };
}
