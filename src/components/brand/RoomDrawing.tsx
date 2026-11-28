import { useId } from "react";
import { GAP_RATIO } from "@/design/brand";

/**
 * The planning room as a one-point perspective line drawing: the long table,
 * the low pendant, the map cabinet on the left wall, the far wall with its
 * slit, and a figure at architectural scale. Four lighting states, matching
 * the 3D scene (docs/creative-direction.md §5). Phase 04 replaces this with
 * the rendered scene; the composition and proportions carry over.
 */
export type RoomState = "before" | "working" | "first-light" | "daylight";

const W = 400;
const H = 260;
const VP = { x: 200, y: 118 };
/** Depth scale of the far wall relative to the picture plane. */
const FAR = 0.3;

/** Projects a point on the picture plane toward the vanishing point by depth t (0 near, 1 far wall). */
function p(x: number, y: number, t: number): [number, number] {
  const s = 1 - (1 - FAR) * t;
  return [VP.x + (x - VP.x) * s, VP.y + (y - VP.y) * s];
}
const pt = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const poly = (pts: Array<[number, number]>) => `M${pts.map(pt).join("L")}Z`;
const seg = (a: [number, number], b: [number, number]) => `M${pt(a)}L${pt(b)}`;

/** Figure outline on a 100-unit height, centred on x = 50. Back view, neutral, featureless. */
const FIGURE =
  "M46 16L36.5 20L33.5 26L32.5 54L35.5 55L37.5 31L39 52L40 94L39 100L47 100L48.5 58L51.5 58L53 100L61 100L60 94L61 52L62.5 31L64.5 55L67.5 54L66.5 26L63.5 20L54 16Z";

function Figure({ x, base, height, className }: { x: number; base: number; height: number; className?: string }) {
  const s = height / 100;
  return (
    <g transform={`translate(${x - 50 * s} ${base - height}) scale(${s})`} className={className}>
      <circle cx="50" cy="8.5" r="6.5" />
      <path d={FIGURE} />
    </g>
  );
}

export function RoomDrawing({
  state,
  className,
  title,
  fit = "contain",
}: {
  state: RoomState;
  className?: string;
  title?: string;
  /** cover: fill the box and crop (full-bleed backgrounds). */
  fit?: "contain" | "cover";
}) {
  const id = useId().replace(/:/g, "");
  const opening = { before: GAP_RATIO * 0.32, working: GAP_RATIO * 0.32, "first-light": 0.42, daylight: 1 }[state];
  const lit = state === "first-light" || state === "daylight";

  // Room box
  const nearTL: [number, number] = [0, 0];
  const nearTR: [number, number] = [W, 0];
  const nearBL: [number, number] = [0, H];
  const nearBR: [number, number] = [W, H];
  const farTL = p(0, 0, 1);
  const farTR = p(W, 0, 1);
  const farBL = p(0, H, 1);
  const farBR = p(W, H, 1);
  const farW = farTR[0] - farTL[0];
  const farH = farBL[1] - farTL[1];

  // Slit in the far wall, centred, full height
  const slitW = farW * opening;
  const slitX = VP.x - slitW / 2;

  // Table: a long, narrow slab down the centre, set back from the viewer.
  const tableY = H * 0.7;
  const T_NEAR = 0.34;
  const T_FAR = 0.8;
  const tNearL = p(152, tableY, T_NEAR);
  const tNearR = p(248, tableY, T_NEAR);
  const tFarL = p(152, tableY, T_FAR);
  const tFarR = p(248, tableY, T_FAR);
  const legH = (t: number) => (H - tableY) * (1 - (1 - FAR) * t);

  // Pendant: a long linear fixture over the table
  const pY = H * 0.36;
  const pend = [p(190, pY, 0.38), p(210, pY, 0.38), p(210, pY, 0.76), p(190, pY, 0.76)] as Array<[number, number]>;

  // Cabinet drawers on the left wall
  const drawers = [0, 1, 2, 3, 4, 5].map((i) => {
    const top = H * 0.5 + i * 13;
    return seg(p(0, top, 0.18), p(0, top, 0.58));
  });

  const line = state === "daylight" ? "text-platinum/65" : lit ? "text-platinum/55" : "text-platinum/40";
  // At night the figure stands at the near side of the table's far end (between the hero text and panel); once light
  // arrives, at the threshold of the opening. Scaled by depth, ~1.75m in a 3m room.
  const [figX, figT] = lit ? [200, 0.97] : [128, 0.94];
  const [figureX, figureBase] = p(figX, H, figT);
  const figureH = H * (1 - (1 - FAR) * figT) * 0.58;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={`beyond-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-platinum)" stopOpacity={lit ? 0.3 : 0.1} />
          <stop offset="1" stopColor="var(--color-gold)" stopOpacity={lit ? 0.44 : 0.08} />
        </linearGradient>
        <clipPath id={`room-${id}`}>
          <rect width={W} height={H} />
        </clipPath>
      </defs>
      <g clipPath={`url(#room-${id})`}>
        {/* What lies beyond the opening: light and one horizon line, never a sun. */}
        <rect x={slitX} y={farTL[1]} width={slitW} height={farH} fill={`url(#beyond-${id})`} />
        {lit && (
          <line
            x1={slitX}
            x2={slitX + slitW}
            y1={farTL[1] + farH * 0.62}
            y2={farTL[1] + farH * 0.62}
            stroke="var(--color-platinum)"
            strokeOpacity="0.45"
            strokeWidth="0.75"
          />
        )}

        {/* Light falling into the room from the opening, across the floor toward the viewer. */}
        {lit && (
          <path
            d={poly([
              [slitX, farBL[1]],
              [slitX + slitW, farBL[1]],
              [VP.x + (slitW / FAR) * (state === "daylight" ? 0.62 : 0.5), H],
              [VP.x - (slitW / FAR) * (state === "daylight" ? 0.62 : 0.5), H],
            ])}
            fill="var(--color-gold)"
            fillOpacity={state === "daylight" ? 0.07 : 0.11}
          />
        )}

        <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" className={line}>
          {/* room edges */}
          <path d={seg(nearTL, farTL)} />
          <path d={seg(nearTR, farTR)} />
          <path d={seg(nearBL, farBL)} />
          <path d={seg(nearBR, farBR)} />
          {/* far wall, with the opening */}
          <path
            d={`M${pt(farTL)}L${slitX} ${farTL[1]}M${slitX + slitW} ${farTL[1]}L${pt(farTR)}L${pt(farBR)}L${slitX + slitW} ${farBR[1]}M${slitX} ${farBL[1]}L${pt(farBL)}Z`}
          />
          <path d={`M${slitX} ${farTL[1]}V${farBL[1]}M${slitX + slitW} ${farTL[1]}V${farBL[1]}`} />
          {/* cabinet */}
          <path d={poly([p(0, H * 0.47, 0.16), p(0, H * 0.47, 0.6), p(0, H, 0.6), p(0, H, 0.16)])} />
          {drawers.map((d) => (
            <path key={d} d={d} strokeOpacity="0.6" />
          ))}
          {/* legs (the top is drawn below, solid, so it hides what is behind it) */}
          <path
            d={`${seg(tNearL, [tNearL[0], tNearL[1] + legH(T_NEAR)])}${seg(tNearR, [tNearR[0], tNearR[1] + legH(T_NEAR)])}`}
          />
          <path
            d={`${seg(tFarL, [tFarL[0], tFarL[1] + legH(T_FAR)])}${seg(tFarR, [tFarR[0], tFarR[1] + legH(T_FAR)])}`}
          />
          {/* pendant and its suspension */}
          <path d={poly(pend)} />
          <path
            d={`${seg(p(200, 0, 0.3), p(200, pY, 0.3))}${seg(p(200, 0, 0.7), p(200, pY, 0.7))}`}
            strokeOpacity="0.5"
          />
        </g>

        <Figure x={figureX} base={figureBase} height={figureH} className={lit ? "fill-obsidian" : "fill-platinum/45"} />

        {/* Table top: solid, so it occludes the floor and anything behind it. */}
        <path
          d={poly([tNearL, tNearR, tFarR, tFarL])}
          fill="var(--color-obsidian)"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className={line}
        />

        {/* The plan on the table: dim at night, drawn while working, complete by day. */}
        {state !== "before" && (
          <path
            d={`M${pt(p(164, tableY, 0.38))}L${pt(p(205, tableY, 0.52))}L${pt(p(190, tableY, 0.64))}L${pt(p(236, tableY, 0.77))}`}
            fill="none"
            stroke="var(--color-gold)"
            strokeOpacity={state === "working" ? 0.8 : 0.6}
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {/* Pendant light pooled on the table at night. */}
        {!lit && <path d={poly(pend)} fill="var(--color-platinum)" fillOpacity="0.18" />}
      </g>
    </svg>
  );
}
