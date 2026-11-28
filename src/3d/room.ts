import { GAP_RATIO } from "@/design/brand";

/**
 * The planning room, in metres. x to the right, y up, z toward the viewer;
 * the far wall's inner face is at z = -DEPTH. One source for the 3D scene,
 * the camera shots and the tests (docs/creative-direction.md §5).
 */
export const ROOM = {
  width: 7.2,
  height: 3.4,
  depth: 13,
  /** Behind the viewer: a back wall closes the box so nothing leaks in. */
  behind: 3,
  /** Far wall thickness; its reveals catch the first light. */
  wallThickness: 0.38,
} as const;

/**
 * The opening in the far wall, as a fraction of the wall's width. Closed it is
 * a full-height slit; open it takes the mark's proportion exactly (pillar 8,
 * gap 4, pillar 8), so the far wall becomes the logo without drawing it.
 */
export const OPENING = {
  slit: 0.06,
  open: GAP_RATIO,
} as const;

/** A standing-height planning table: long, narrow, two slab legs. No chairs. */
export const TABLE = {
  /**
   * Off the room's axis, to the left: the light from the upper right crosses
   * it, and its pendant never hangs in front of the opening.
   */
  x: -0.85,
  length: 5.6,
  width: 1.25,
  height: 0.92,
  top: 0.05,
  /** Near and far ends along z. */
  near: -4.2,
  far: -9.8,
  /** The matte display set into the top, inset from the edges. */
  display: { length: 4.5, width: 0.74 },
  /** Steel trestles, set in from each end. */
  leg: { inset: 0.45 },
} as const;

/** A low linear pendant over the table. */
export const PENDANT = {
  length: 3.4,
  width: 0.11,
  depth: 0.075,
  y: 2.02,
} as const;

/** A flat-file map cabinet on the left wall: two units side by side, six wide drawers each. */
export const CABINET = {
  depthIntoRoom: 0.92,
  length: 2.5,
  height: 0.94,
  plinth: 0.08,
  drawers: 6,
  /** Centre along z. */
  z: -6.1,
} as const;

/** Where the figure stands for each placement (back to the viewer, facing the far wall). */
export const FIGURE_PLACES = {
  /**
   * Just past the table's far end, nearest the opening, one shoulder against
   * the slit's light: between the hero text and panel, and legible at night.
   */
  table: { x: -0.3, z: -10.5 },
  /** In the opening, just past the wall's inner face. */
  threshold: { x: -0.18, z: -ROOM.depth - 0.12 },
} as const;

export type FigurePlace = keyof typeof FIGURE_PLACES;

/** Standing eye height for every shot; also the height of the horizon beyond. */
export const EYE_HEIGHT = 1.58;
