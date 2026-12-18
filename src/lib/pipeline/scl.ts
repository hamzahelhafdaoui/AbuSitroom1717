/** SCL crop quality — guide §5.3. Bad: nodata, defective, shadow, cloud med/high, cirrus. */

export const SCL_BAD = new Set([0, 1, 3, 8, 9, 10]);

export interface CropQuality {
  badPct: number;
  nodataPct: number;
  usable: boolean;
}

export function cropQuality(scl: Uint8Array | ArrayLike<number>): CropQuality {
  const n = scl.length;
  if (!n) return { badPct: 100, nodataPct: 100, usable: false };
  let bad = 0;
  let nodata = 0;
  for (let i = 0; i < n; i++) {
    const v = scl[i]!;
    if (SCL_BAD.has(v)) bad++;
    if (v === 0) nodata++;
  }
  const badFrac = bad / n;
  const nodataFrac = nodata / n;
  return {
    badPct: Math.round(badFrac * 1000) / 10,
    nodataPct: Math.round(nodataFrac * 1000) / 10,
    usable: badFrac < 0.1 && nodataFrac < 0.05,
  };
}

/** Mask pixels bad on either date. */
export function eitherBadMask(
  beforeScl: Uint8Array | ArrayLike<number>,
  afterScl: Uint8Array | ArrayLike<number>,
): Uint8Array {
  const n = Math.min(beforeScl.length, afterScl.length);
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = SCL_BAD.has(beforeScl[i]!) || SCL_BAD.has(afterScl[i]!) ? 1 : 0;
  }
  return out;
}
