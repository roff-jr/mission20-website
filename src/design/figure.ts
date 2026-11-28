/**
 * The figure: one person at architectural scale, seen from behind, standing
 * quietly (docs/creative-direction.md §5). Used by the room drawing (SVG) and
 * the 3D scene (extruded), so both show the same person.
 *
 * Proportions are those of a 1.76 m adult in a utility uniform: 7.5 heads
 * tall, shoulders about 0.47 m across the sleeves, the blouse worn untucked to
 * the top of the thigh, trousers bloused over the boots. No face, insignia,
 * headgear or kit. Weight rests slightly on one leg so the outline reads as a
 * person rather than a pictogram.
 *
 * Coordinates: 100 units tall, centred on x = 50, y pointing down (SVG).
 */

export const FIGURE_HEIGHT_M = 1.76;
export const FIGURE_UNITS = 100;

type Pt = readonly [dx: number, y: number, corner?: boolean];

/** The figure's right side, from the crown to the crotch (dx from the centre line). */
const side: readonly Pt[] = [
  [0, 0],
  [3.6, 0.9],
  [5.1, 4.2],
  [5.0, 7.6],
  [4.1, 10.7],
  [3.3, 12.5, true],
  [6.6, 14.6],
  [10.7, 16.6],
  [12.6, 18.6],
  [13.4, 21.8],
  [13.6, 27.5],
  [13.6, 33],
  [13.4, 38.5],
  [12.9, 45],
  [12.3, 50.4],
  [12.4, 54.4],
  [11.5, 58.4],
  [10.1, 59.1],
  [9.4, 56],
  [9.1, 53.2, true],
  [8.9, 60],
  [8.2, 72],
  [8.0, 79],
  [8.5, 86.4],
  [7.6, 88.8, true],
  [7.0, 93],
  [7.4, 99.3],
  [7.2, 100, true],
  [1.6, 100, true],
  [1.5, 94],
  [1.9, 88.6],
  [1.5, 86.4],
  [2.0, 72],
  [1.2, 60],
  [0, 56.6, true],
];

/** The gap between arm and blouse above the hand, drawn as a hole. */
const armGap: readonly Pt[] = [
  [10.6, 37.5, true],
  [11.9, 38.6],
  [11.6, 45],
  [11.1, 49.6, true],
  [10.5, 48.4],
  [10.2, 43],
];

/**
 * Small departures from symmetry, as horizontal offsets: weight on the
 * figure's left leg (the pelvis shifts toward it and that hip sits out, the
 * other knee softens) and the head carried a fraction off centre.
 */
function offset(y: number, rightSide: boolean): number {
  const head = y < 11.5 ? -0.4 : y < 14 ? -0.4 * (1 - (y - 11.5) / 2.5) : 0;
  const hip = y > 44 && y < 66 ? Math.sin(((y - 44) / 22) * Math.PI) : 0;
  const knee = y > 62 && y < 86 ? Math.sin(((y - 62) / 24) * Math.PI) : 0;
  return head + (rightSide ? -0.4 * hip - 0.5 * knee : -0.9 * hip);
}

type Pt2 = { x: number; y: number; corner: boolean };

const place = ([dx, y, c]: Pt, rightSide: boolean): Pt2 => ({
  x: 50 + (rightSide ? dx : -dx) + offset(y, rightSide),
  y,
  corner: !!c,
});

function outline(): Pt2[] {
  const right = side.map((p) => place(p, true));
  // Mirror for the left side, crotch back up to the crown (the end points are shared).
  const left = side
    .slice(1, -1)
    .reverse()
    .map((p) => place(p, false));
  return [...right, ...left];
}

function hole(rightSide: boolean): Pt2[] {
  const pts = armGap.map((p) => place(p, rightSide));
  return rightSide ? pts : pts.reverse();
}

const f = (n: number) => Number(n.toFixed(2)).toString();

/**
 * Closed Catmull-Rom spline through the points, as cubic Bézier segments.
 * Corners keep their handles at zero length so joints stay crisp.
 */
function smoothPath(pts: Pt2[], tension = 1): string {
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n];
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const k1 = p1.corner ? 0 : tension / 6;
    const k2 = p2.corner ? 0 : tension / 6;
    const c1x = p1.x + (p2.x - p0.x) * k1;
    const c1y = p1.y + (p2.y - p0.y) * k1;
    const c2x = p2.x - (p3.x - p1.x) * k2;
    const c2y = p2.y - (p3.y - p1.y) * k2;
    d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return `${d}Z`;
}

/** The figure outline plus its two arm gaps. Render with fill-rule="evenodd". */
export const figurePath = [smoothPath(outline()), smoothPath(hole(true)), smoothPath(hole(false))].join("");

export type PathCommand =
  | { op: "M"; x: number; y: number }
  | { op: "C"; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
  | { op: "Z" };

/** Parses the absolute M/C/Z subset that figurePath uses (for building 3D shapes). */
export function parseFigurePath(d: string): PathCommand[][] {
  const tokens = d.match(/[MCZ]|-?\d*\.?\d+/g) ?? [];
  const subpaths: PathCommand[][] = [];
  let current: PathCommand[] = [];
  let i = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const op = tokens[i++];
    if (op === "M") {
      current = [{ op: "M", x: num(), y: num() }];
      subpaths.push(current);
    } else if (op === "C") {
      current.push({ op: "C", x1: num(), y1: num(), x2: num(), y2: num(), x: num(), y: num() });
    } else if (op === "Z") {
      current.push({ op: "Z" });
    } else {
      throw new Error(`Unsupported path token ${op}`);
    }
  }
  return subpaths;
}
