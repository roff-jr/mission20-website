import { ExtrudeGeometry, Shape } from "three";
import { FIGURE_HEIGHT_M, FIGURE_UNITS, figurePath, parseFigurePath } from "@/design/figure";

/**
 * The figure as a shallow extrusion of the shared outline (src/design/figure.ts),
 * feet at the origin, facing +z (back to the viewer). Rounded edges catch a
 * rim of light when it stands in the opening.
 */
export function figureGeometry() {
  const s = FIGURE_HEIGHT_M / FIGURE_UNITS;
  const toWorld = (x: number, y: number): [number, number] => [(x - 50) * s, (FIGURE_UNITS - y) * s];
  const [outline, ...holes] = parseFigurePath(figurePath).map((cmds) => {
    const shape = new Shape();
    for (const c of cmds) {
      if (c.op === "M") shape.moveTo(...toWorld(c.x, c.y));
      else if (c.op === "C") shape.bezierCurveTo(...toWorld(c.x1, c.y1), ...toWorld(c.x2, c.y2), ...toWorld(c.x, c.y));
    }
    return shape;
  });
  outline.holes.push(...holes);
  const depth = 0.16;
  const geo = new ExtrudeGeometry(outline, {
    depth,
    curveSegments: 6,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}
