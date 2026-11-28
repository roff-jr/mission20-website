/**
 * Surface colours for the room, in sRGB hex. Muted, matte, from the same
 * family as the interface (obsidian, forest, command): the room should feel
 * like the place the interface lives in, not a showroom. Nothing in the room
 * is gold; gold only ever arrives as light (the plan on the display, the
 * first light itself).
 */
export const surfaces = {
  /** Mineral plaster, close to command (#24352D) but greyer. */
  wall: { color: "#3A403B", roughness: 0.94 },
  ceiling: { color: "#2A2E2B", roughness: 0.97 },
  /** Polished concrete: catches soft reflections of the opening and the pendant. */
  floor: { color: "#2C302D", roughness: 0.5 },
  /** Blackened oak. */
  table: { color: "#2A2B27", roughness: 0.55 },
  /** The matte display: near black until it shows something. */
  display: { color: "#0E1110", roughness: 0.82 },
  /** Blackened steel. */
  steel: { color: "#202422", roughness: 0.55, metalness: 0.25 },
  drawer: { color: "#1C201E", roughness: 0.6, metalness: 0.2 },
  pull: { color: "#0E100F", roughness: 0.7 },
  pendant: { color: "#141615", roughness: 0.7, metalness: 0.15 },
  /** The figure: desaturated, a measure of scale rather than a character. */
  figure: { color: "#3A3F3B", roughness: 0.92 },
} as const;

/** Display graphics (drawn into the display's emissive texture). */
export const displayInk = {
  grid: "#D8DAD6",
  plan: "#C7A75B",
  contour: "#D8DAD6",
} as const;
