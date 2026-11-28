import { displayInk } from "./palette";

/**
 * What the matte display set into the table shows: a faint grid, the plan as
 * a stepped line across the length of the table (drawn up to `plan`, 0–1),
 * and, in the financial-strategy stage only, contour lines at 6% or less.
 * No numbers, no text, no charts that pretend to be data.
 */
const PLAN: ReadonlyArray<readonly [number, number]> = [
  [0.03, 0.8],
  [0.2, 0.8],
  [0.2, 0.66],
  [0.41, 0.66],
  [0.41, 0.5],
  [0.62, 0.5],
  [0.62, 0.36],
  [0.82, 0.36],
  [0.82, 0.22],
  [0.97, 0.22],
];

function planLength() {
  let total = 0;
  for (let i = 1; i < PLAN.length; i++) {
    total += Math.hypot(PLAN[i][0] - PLAN[i - 1][0], (PLAN[i][1] - PLAN[i - 1][1]) / 6);
  }
  return total;
}

export function drawDisplay(ctx: CanvasRenderingContext2D, plan: number, contours: number) {
  const { width: w, height: h } = ctx.canvas;
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);

  // Grid: 24 columns, 4 rows.
  ctx.strokeStyle = displayInk.grid;
  ctx.globalAlpha = 0.07;
  ctx.lineWidth = Math.max(1, w / 1400);
  ctx.beginPath();
  for (let i = 1; i < 24; i++) {
    const x = Math.round((i / 24) * w) + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let j = 1; j < 4; j++) {
    const y = Math.round((j / 4) * h) + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Contours: only in the financial-strategy stage, at 6% or less.
  if (contours > 0) {
    ctx.globalAlpha = Math.min(0.06, contours);
    ctx.strokeStyle = displayInk.contour;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const u = i / 96;
        const y = h * (0.15 + k * 0.11 + 0.05 * Math.sin(u * 9 + k * 0.7) + 0.03 * Math.sin(u * 23 - k));
        if (i === 0) ctx.moveTo(u * w, y);
        else ctx.lineTo(u * w, y);
      }
      ctx.stroke();
    }
  }

  // The plan, drawn to its current extent.
  if (plan > 0) {
    let budget = planLength() * Math.min(1, plan);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = displayInk.plan;
    ctx.lineWidth = Math.max(2, w / 520);
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(PLAN[0][0] * w, PLAN[0][1] * h);
    const reached: Array<readonly [number, number]> = [PLAN[0]];
    for (let i = 1; i < PLAN.length && budget > 0; i++) {
      const [x0, y0] = PLAN[i - 1];
      const [x1, y1] = PLAN[i];
      const len = Math.hypot(x1 - x0, (y1 - y0) / 6);
      const t = Math.min(1, budget / len);
      ctx.lineTo((x0 + (x1 - x0) * t) * w, (y0 + (y1 - y0) * t) * h);
      budget -= len;
      if (t === 1) reached.push(PLAN[i]);
    }
    ctx.stroke();
    // Phase marks where the plan steps up.
    ctx.fillStyle = displayInk.plan;
    const s = Math.max(4, w / 260);
    for (let i = 2; i < reached.length; i += 2) {
      const [x, y] = reached[i];
      ctx.fillRect(x * w - s / 2, y * h - s / 2, s, s);
    }
  }
  ctx.globalAlpha = 1;
}
