import { mix } from "./color";
import { EYE_HEIGHT } from "./room";

/**
 * Camera shots as data. Every shot is taken the way an architectural
 * photographer would: a level camera (verticals stay vertical) with the
 * composition set by shifting the lens, not by tilting.
 *
 * A shot is composed for a reference aspect ratio. At any other aspect the
 * frame is cropped exactly like CSS `object-fit: cover`, so a pre-rendered
 * still and the live canvas line up when one replaces the other.
 */
export type Shot = {
  /** Camera position in metres. */
  position: readonly [x: number, y: number, z: number];
  /** Degrees; positive turns the camera to the left. */
  yaw: number;
  /** Vertical field of view in degrees, at the reference aspect. */
  fov: number;
  /** The aspect ratio the shot is composed for. */
  aspect: number;
  /** Lens shift in normalised device units at the reference aspect: +x moves the picture right, +y up. */
  shift: readonly [x: number, y: number];
};

export const shots = {
  /** Hero and debrief: from the back of the room, the opening between the text and the panel. */
  hero: {
    position: [0.6, EYE_HEIGHT, 2.5],
    yaw: 0,
    fov: 44,
    aspect: 16 / 9,
    shift: [0.24, -0.02],
  },
  /** Working light: closer, beside the table, the display in view and the pendant clear of the slit. */
  working: {
    position: [0.7, EYE_HEIGHT + 0.2, -1.6],
    yaw: 9,
    fov: 42,
    aspect: 16 / 9,
    shift: [0.02, -0.24],
  },
  /** The threshold, wide: the length of the room and the figure in the opening. */
  threshold: {
    position: [0.15, EYE_HEIGHT, 2.5],
    yaw: 0,
    fov: 38,
    aspect: 21 / 9,
    shift: [0, -0.04],
  },
  /** The threshold on narrow screens. */
  thresholdTall: {
    position: [0.15, EYE_HEIGHT, 2.5],
    yaw: 0,
    fov: 40,
    aspect: 4 / 3,
    shift: [0, -0.02],
  },
} as const satisfies Record<string, Shot>;

export type ShotName = keyof typeof shots;

/**
 * The vertical field of view and lens shift that show the shot's reference
 * frame cropped to `aspect`, as `object-fit: cover; object-position: center`
 * would crop an image of it.
 */
export function coverFraming(shot: Shot, aspect: number): { fov: number; shift: [number, number] } {
  const tanRef = Math.tan(((shot.fov / 2) * Math.PI) / 180);
  if (aspect >= shot.aspect) {
    // Wider than the reference: keep the width, crop top and bottom.
    const tan = (tanRef * shot.aspect) / aspect;
    return {
      fov: ((2 * Math.atan(tan)) / Math.PI) * 180,
      shift: [shot.shift[0], (shot.shift[1] * aspect) / shot.aspect],
    };
  }
  // Narrower: keep the height, crop the sides.
  return { fov: shot.fov, shift: [(shot.shift[0] * shot.aspect) / aspect, shot.shift[1]] };
}

/** A shot partway between two others (for the scroll system, phase 05). */
export function mixShots(a: Shot, b: Shot, t: number): Shot {
  return {
    position: [
      mix(a.position[0], b.position[0], t),
      mix(a.position[1], b.position[1], t),
      mix(a.position[2], b.position[2], t),
    ],
    yaw: mix(a.yaw, b.yaw, t),
    fov: mix(a.fov, b.fov, t),
    aspect: mix(a.aspect, b.aspect, t),
    shift: [mix(a.shift[0], b.shift[0], t), mix(a.shift[1], b.shift[1], t)],
  };
}

/**
 * Projects a world point to normalised device coordinates for a shot at a
 * given aspect: the same projection the scene camera uses. Lets tests check
 * composition rules (the opening between text and panel, the figure's size)
 * without rendering.
 */
export function project(
  shot: Shot,
  aspect: number,
  point: readonly [number, number, number],
): [number, number, number] {
  const { fov, shift } = coverFraming(shot, aspect);
  const yaw = (shot.yaw * Math.PI) / 180;
  // World → camera: translate, then rotate by -yaw about y.
  const dx = point[0] - shot.position[0];
  const dy = point[1] - shot.position[1];
  const dz = point[2] - shot.position[2];
  const cx = Math.cos(yaw) * dx - Math.sin(yaw) * dz;
  const cz = Math.sin(yaw) * dx + Math.cos(yaw) * dz;
  const depth = -cz;
  const t = Math.tan(((fov / 2) * Math.PI) / 180);
  return [cx / (depth * t * aspect) + shift[0], dy / (depth * t) + shift[1], depth];
}
