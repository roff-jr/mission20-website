import { OPENING, type FigurePlace } from "./room";
import { hexToLinear, mix, mixLinear, type Linear } from "./color";

/**
 * The room's four lighting states (docs/creative-direction.md §5) as data.
 * One room, one view beyond; light changes, the room does not. A journey
 * position between two states is a blend of their numbers, never a cut,
 * except where a cut is the honest thing (the figure does not walk).
 *
 * Light direction rule: the key light comes from the upper right, through the
 * opening. We never show its source.
 */
export const lightStates = ["before", "working", "first-light", "daylight"] as const;
export type LightState = (typeof lightStates)[number];

type Hex = `#${string}`;

export type LightingSpec = {
  /** Width of the far-wall opening as a fraction of the wall. */
  opening: number;
  /** Renderer exposure (AgX tone mapping). */
  exposure: number;
  /** Sky/ground fill: the room's ambient level. */
  fill: { sky: Hex; ground: Hex; intensity: number };
  /** The linear pendant over the table. */
  pendant: { color: Hex; intensity: number };
  /** Soft light from the opening itself, facing into the room. */
  opening_light: { color: Hex; intensity: number };
  /** The light from beyond: enters through the opening, casts the shadows. */
  key: { color: Hex; intensity: number; elevation: number; azimuth: number };
  /** The open field beyond the wall: atmosphere and one hairline horizon. */
  beyond: { zenith: Hex; horizon: Hex; ground: Hex; line: number };
  /** The matte display set into the table. */
  display: { intensity: number; plan: number; contours: number };
  /** Where the figure stands, if present. */
  figure: FigurePlace | null;
};

export const lighting: Record<LightState, LightingSpec> = {
  before: {
    opening: OPENING.slit,
    exposure: 1.7,
    fill: { sky: "#7E8C96", ground: "#141A17", intensity: 1 },
    pendant: { color: "#FFE6C4", intensity: 30 },
    opening_light: { color: "#AEBCC8", intensity: 3 },
    key: { color: "#F3DFB8", intensity: 0, elevation: 20, azimuth: 14 },
    beyond: { zenith: "#1A232B", horizon: "#56646E", ground: "#141A1C", line: 0.35 },
    display: { intensity: 0.5, plan: 0, contours: 0 },
    figure: "table",
  },
  working: {
    opening: OPENING.slit,
    exposure: 1.6,
    fill: { sky: "#B9C0BC", ground: "#1A201D", intensity: 1.2 },
    pendant: { color: "#FFF1DE", intensity: 34 },
    opening_light: { color: "#C9D1D6", intensity: 4 },
    key: { color: "#F3DFB8", intensity: 0, elevation: 20, azimuth: 14 },
    beyond: { zenith: "#2C353B", horizon: "#7D878C", ground: "#1E2426", line: 0.4 },
    display: { intensity: 0.9, plan: 0.55, contours: 0.06 },
    figure: null,
  },
  "first-light": {
    opening: OPENING.open,
    exposure: 1.45,
    fill: { sky: "#C9C4B6", ground: "#2A271F", intensity: 0.9 },
    pendant: { color: "#FFF1DE", intensity: 0 },
    opening_light: { color: "#F2E6CC", intensity: 10 },
    key: { color: "#F6E2B6", intensity: 8, elevation: 20, azimuth: 14 },
    beyond: { zenith: "#5E6B70", horizon: "#CDBF9F", ground: "#7A7466", line: 0.5 },
    display: { intensity: 0.7, plan: 0.85, contours: 0 },
    figure: "threshold",
  },
  daylight: {
    opening: OPENING.open,
    exposure: 2.1,
    fill: { sky: "#E4E1D7", ground: "#5A564B", intensity: 3.2 },
    pendant: { color: "#FFF1DE", intensity: 0 },
    opening_light: { color: "#F1ECE0", intensity: 12 },
    key: { color: "#F4EBD8", intensity: 4, elevation: 30, azimuth: 12 },
    beyond: { zenith: "#76858B", horizon: "#C9C8C0", ground: "#8A877E", line: 0.45 },
    display: { intensity: 0.9, plan: 1, contours: 0 },
    figure: null,
  },
};

/** A lighting state resolved for rendering: colours in linear light. */
export type Lighting = {
  opening: number;
  exposure: number;
  fill: { sky: Linear; ground: Linear; intensity: number };
  pendant: { color: Linear; intensity: number };
  opening_light: { color: Linear; intensity: number };
  key: { color: Linear; intensity: number; elevation: number; azimuth: number };
  beyond: { zenith: Linear; horizon: Linear; ground: Linear; line: number };
  display: { intensity: number; plan: number; contours: number };
  figure: { place: FigurePlace; presence: number } | null;
};

function resolve(s: LightingSpec): Lighting {
  return {
    opening: s.opening,
    exposure: s.exposure,
    fill: { sky: hexToLinear(s.fill.sky), ground: hexToLinear(s.fill.ground), intensity: s.fill.intensity },
    pendant: { color: hexToLinear(s.pendant.color), intensity: s.pendant.intensity },
    opening_light: { color: hexToLinear(s.opening_light.color), intensity: s.opening_light.intensity },
    key: { ...s.key, color: hexToLinear(s.key.color) },
    beyond: {
      zenith: hexToLinear(s.beyond.zenith),
      horizon: hexToLinear(s.beyond.horizon),
      ground: hexToLinear(s.beyond.ground),
      line: s.beyond.line,
    },
    display: { ...s.display },
    figure: s.figure ? { place: s.figure, presence: 1 } : null,
  };
}

const resolved = Object.fromEntries(lightStates.map((k) => [k, resolve(lighting[k])])) as Record<LightState, Lighting>;

export const lightingFor = (state: LightState): Lighting => resolved[state];

/**
 * Lighting at a journey position: 0 = before, 1 = working, 2 = first light,
 * 3 = daylight; fractions blend the neighbouring states.
 *
 * The figure never moves between places. It is present at full strength in
 * its own state and steps out of the light as the blend leaves it, so a
 * scroll between two placements shows one, then neither, then the other.
 */
export function lightingAt(position: number): Lighting {
  const x = Math.min(lightStates.length - 1, Math.max(0, position));
  const i = Math.min(lightStates.length - 2, Math.floor(x));
  const t = x - i;
  const a = resolved[lightStates[i]];
  const b = resolved[lightStates[i + 1]];
  if (t === 0) return a;
  if (t === 1) return b;
  return {
    opening: mix(a.opening, b.opening, t),
    exposure: mix(a.exposure, b.exposure, t),
    fill: {
      sky: mixLinear(a.fill.sky, b.fill.sky, t),
      ground: mixLinear(a.fill.ground, b.fill.ground, t),
      intensity: mix(a.fill.intensity, b.fill.intensity, t),
    },
    pendant: {
      color: mixLinear(a.pendant.color, b.pendant.color, t),
      intensity: mix(a.pendant.intensity, b.pendant.intensity, t),
    },
    opening_light: {
      color: mixLinear(a.opening_light.color, b.opening_light.color, t),
      intensity: mix(a.opening_light.intensity, b.opening_light.intensity, t),
    },
    key: {
      color: mixLinear(a.key.color, b.key.color, t),
      intensity: mix(a.key.intensity, b.key.intensity, t),
      elevation: mix(a.key.elevation, b.key.elevation, t),
      azimuth: mix(a.key.azimuth, b.key.azimuth, t),
    },
    beyond: {
      zenith: mixLinear(a.beyond.zenith, b.beyond.zenith, t),
      horizon: mixLinear(a.beyond.horizon, b.beyond.horizon, t),
      ground: mixLinear(a.beyond.ground, b.beyond.ground, t),
      line: mix(a.beyond.line, b.beyond.line, t),
    },
    display: {
      intensity: mix(a.display.intensity, b.display.intensity, t),
      plan: mix(a.display.plan, b.display.plan, t),
      contours: mix(a.display.contours, b.display.contours, t),
    },
    figure: figureBetween(a.figure, b.figure, t),
  };
}

function figureBetween(a: Lighting["figure"], b: Lighting["figure"], t: number): Lighting["figure"] {
  if (a && b && a.place === b.place) return a;
  // Leave the first placement over the first half, arrive at the second over the second half.
  if (t < 0.5) return a ? { place: a.place, presence: 1 - t * 2 } : null;
  return b ? { place: b.place, presence: (t - 0.5) * 2 } : null;
}

export const positionOf = (state: LightState) => lightStates.indexOf(state);
