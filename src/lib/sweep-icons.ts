import type { Map as MlMap } from "maplibre-gl";

/**
 * Map sprites for the Sahel Record sweep layer. Drawn procedurally (no assets):
 *  - thermal anomaly: hatched ring with short outward rays
 *  - humanitarian corroboration: open square with an inner ring (not an aid-agency emblem)
 *  - morphology / damage: diagonal hatch inside the square
 *  - airframe: plain aircraft silhouette over the thermal ring
 * No reticles or crosshairs.
 */
const SIZE = 96;
const C = SIZE / 2;
const THERMAL = "#c4894a";
const DAMAGE = "#b45a3c";
const PAPER = "#d5e4dc";
const BG = "rgba(7,9,11,0.86)";

function canvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const cv = document.createElement("canvas");
  cv.width = SIZE;
  cv.height = SIZE;
  return [cv, cv.getContext("2d") as CanvasRenderingContext2D];
}

function hatch(ctx: CanvasRenderingContext2D, color: string, gap: number, width: number) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  for (let k = -SIZE; k < SIZE * 2; k += gap) {
    ctx.beginPath();
    ctx.moveTo(k, SIZE);
    ctx.lineTo(k + SIZE, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function ring(ctx: CanvasRenderingContext2D) {
  const r = 29;
  ctx.save();
  ctx.strokeStyle = THERMAL;
  ctx.lineWidth = 3.6;
  ctx.lineCap = "butt";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(a) * (r + 5), C + Math.sin(a) * (r + 5));
    ctx.lineTo(C + Math.cos(a) * (r + 14), C + Math.sin(a) * (r + 14));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(C, C, r, 0, Math.PI * 2);
  ctx.fillStyle = BG;
  ctx.fill();
  ctx.save();
  ctx.clip();
  hatch(ctx, THERMAL, 8, 2.4);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(C, C, r, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function square(ctx: CanvasRenderingContext2D, morph: boolean) {
  const h = 28;
  ctx.save();
  ctx.fillStyle = BG;
  ctx.fillRect(C - h, C - h, h * 2, h * 2);
  if (morph) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(C - h, C - h, h * 2, h * 2);
    ctx.clip();
    hatch(ctx, DAMAGE, 8, 2.6);
    ctx.restore();
  }
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 4;
  ctx.strokeRect(C - h, C - h, h * 2, h * 2);
  ctx.beginPath();
  ctx.arc(C, C, 10, 0, Math.PI * 2);
  ctx.fillStyle = BG;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

function plane(ctx: CanvasRenderingContext2D) {
  const P: Array<[number, number]> = [
    [0, -10], [1.7, -3.2], [10, 1.6], [10, 3.4], [1.6, 1.4], [1.2, 7], [4, 8.8], [4, 10], [0, 9],
    [-4, 10], [-4, 8.8], [-1.2, 7], [-1.6, 1.4], [-10, 3.4], [-10, 1.6], [-1.7, -3.2],
  ];
  ctx.save();
  ctx.translate(C, C);
  ctx.rotate((38 * Math.PI) / 180);
  ctx.scale(2.1, 2.1);
  ctx.beginPath();
  P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = "#e8f6ee";
  ctx.strokeStyle = "#07090b";
  ctx.lineWidth = 1.2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

const DRAW: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  "sweep-thermal": (ctx) => ring(ctx),
  "sweep-human": (ctx) => square(ctx, false),
  "sweep-human-morph": (ctx) => square(ctx, true),
  "sweep-thermal-air": (ctx) => {
    ring(ctx);
    plane(ctx);
  },
};

export function addSweepIcons(map: MlMap) {
  for (const [id, draw] of Object.entries(DRAW)) {
    if (map.hasImage(id)) continue;
    const [, ctx] = canvas();
    draw(ctx);
    map.addImage(id, ctx.getImageData(0, 0, SIZE, SIZE), { pixelRatio: 2 });
  }
}

/** Same sprites as small data-URLs for the legend (client only). */
export function sweepIconUrl(id: keyof typeof DRAW): string {
  if (typeof document === "undefined") return "";
  const [cv, ctx] = canvas();
  DRAW[id](ctx);
  return cv.toDataURL("image/png");
}
