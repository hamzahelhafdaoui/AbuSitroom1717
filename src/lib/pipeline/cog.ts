import type { BandAsset, StacScene } from "./stac.ts";

export type BandCube = {
  B02: Float32Array;
  B03: Float32Array;
  B04: Float32Array;
  B8A: Float32Array;
  B12: Float32Array;
  SCL: Uint8Array;
  width: number;
  height: number;
  scene: StacScene;
};

const KEY: Record<Exclude<keyof BandCube, "width" | "height" | "scene">, BandAsset> = {
  B02: "blue",
  B03: "green",
  B04: "red",
  B8A: "nir08",
  B12: "swir22",
  SCL: "scl",
};

/** Scale DN by 0.0001 — do NOT subtract metadata -0.1 offset (guide §3.1). */
export const REFLECTANCE_SCALE = 0.0001;

function clampWindow(
  win: number[],
  width: number,
  height: number,
): { win: number[]; padL: number; padT: number; padR: number; padB: number } {
  const [x0, y0, x1, y1] = win;
  const cx0 = Math.max(0, Math.min(width, x0!));
  const cy0 = Math.max(0, Math.min(height, y0!));
  const cx1 = Math.max(0, Math.min(width, x1!));
  const cy1 = Math.max(0, Math.min(height, y1!));
  return {
    win: [cx0, cy0, cx1, cy1],
    padL: cx0 - x0!,
    padT: cy0 - y0!,
    padR: x1! - cx1,
    padB: y1! - cy1,
  };
}

async function readBandWindow(
  href: string,
  epsg: number,
  lat: number,
  lon: number,
  halfM: number,
  n: number,
  nearest: boolean,
  signal?: AbortSignal,
): Promise<Float32Array | Uint8Array> {
  const { fromUrl } = await import("geotiff");
  const { default: proj4 } = await import("proj4");
  const zone = epsg % 100;
  const utm = `+proj=utm +zone=${zone} ${epsg >= 32700 ? "+south " : ""}+datum=WGS84 +units=m +no_defs`;
  const [cx, cy] = proj4("EPSG:4326", utm, [lon, lat]) as [number, number];
  const tif = await fromUrl(href, { allowFullFile: false }, signal);
  try {
    const img = await tif.getImage();
    const [ox, oy] = img.getOrigin();
    const [rx, ry] = img.getResolution();
    const rawWin = [
      Math.floor((cx - halfM - ox) / rx),
      Math.floor((cy + halfM - oy) / ry),
      Math.ceil((cx + halfM - ox) / rx),
      Math.ceil((cy - halfM - oy) / ry),
    ];
    const { win, padL, padT, padR, padB } = clampWindow(rawWin, img.getWidth(), img.getHeight());
    const readW = Math.max(1, win[2]! - win[0]!);
    const readH = Math.max(1, win[3]! - win[1]!);
    // Map padded request onto n×n output
    const fullW = readW + Math.max(0, padL) + Math.max(0, padR);
    const fullH = readH + Math.max(0, padT) + Math.max(0, padB);
    const data = (await img.readRasters({
      window: win,
      width: Math.max(1, Math.round((readW / fullW) * n)),
      height: Math.max(1, Math.round((readH / fullH) * n)),
      fillValue: 0,
      resampleMethod: nearest ? "nearest" : "bilinear",
      signal,
    } as any)) as unknown as ArrayLike<ArrayLike<number>> & {
      width?: number;
      height?: number;
      [0]: ArrayLike<number>;
    };

    const src = data[0];
    const sw = data.width ?? Math.round(Math.sqrt(src.length));
    const sh = data.height ?? Math.ceil(src.length / sw);
    const out = nearest ? new Uint8Array(n * n) : new Float32Array(n * n);
    // Place read block into padded n×n (zeros = nodata)
    const oxOut = Math.round((Math.max(0, padL) / fullW) * n);
    const oyOut = Math.round((Math.max(0, padT) / fullH) * n);
    const dw = Math.min(n - oxOut, sw);
    const dh = Math.min(n - oyOut, sh);
    for (let y = 0; y < dh; y++) {
      for (let x = 0; x < dw; x++) {
        const v = src[y * sw + x] ?? 0;
        out[(oyOut + y) * n + (oxOut + x)] = v as number;
      }
    }
    return out;
  } finally {
    await tif.close();
  }
}

const cache = new Map<string, BandCube>();

export function cogCacheKey(sceneId: string, lat: number, lon: number, halfM: number) {
  return `${sceneId}_${lat.toFixed(4)}_${lon.toFixed(4)}_${halfM}`;
}

export async function readWindow(
  scene: StacScene,
  lat: number,
  lon: number,
  halfM: number,
  signal?: AbortSignal,
): Promise<BandCube> {
  const n = Math.max(64, Math.min(1000, Math.round((2 * halfM) / 10)));
  const key = cogCacheKey(scene.id, lat, lon, halfM);
  const hit = cache.get(key);
  if (hit) return hit;

  const bands: Partial<BandCube> = { width: n, height: n, scene };
  await Promise.all(
    (Object.keys(KEY) as (keyof typeof KEY)[]).map(async (b) => {
      const asset = KEY[b];
      const href = scene.assets[asset];
      if (!href) throw new Error(`Missing asset ${asset} on ${scene.id}`);
      const nearest = b === "SCL";
      const raw = await readBandWindow(href, scene.epsg, lat, lon, halfM, n, nearest, signal);
      if (b === "SCL") {
        bands.SCL = raw instanceof Uint8Array ? raw : Uint8Array.from(raw as Float32Array);
      } else {
        const f = new Float32Array(raw.length);
        for (let i = 0; i < raw.length; i++) f[i] = Number(raw[i]) * REFLECTANCE_SCALE;
        (bands as any)[b] = f;
      }
    }),
  );

  const cube = bands as BandCube;
  if (cache.size > 24) {
    const first = cache.keys().next().value;
    if (first) cache.delete(first);
  }
  cache.set(key, cube);
  return cube;
}
