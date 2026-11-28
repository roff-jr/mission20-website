/**
 * MISSION 20 design tokens — the single source of truth.
 *
 * `npm run tokens` turns this file into `tokens.generated.css` (Tailwind v4
 * `@theme`). The 3D layer and charts import these values directly, so CSS and
 * WebGL can never drift apart. Edit here, never in the generated file.
 *
 * See docs/creative-direction.md for the reasoning behind each rule.
 */

/** Core palette from the brief, plus a small set of derived values. */
export const color = {
  // Core
  obsidian: "#0B0F0D", // page field
  forest: "#14221C", // panels, raised surfaces
  command: "#24352D", // active / selected surfaces
  gold: "#C7A75B", // light that has landed: primary action, user's data, focus
  amber: "#D69A35", // attention: pending states, shortfall (always outlined/hatched)
  platinum: "#D8DAD6", // primary text
  silver: "#8E9690", // secondary text on obsidian and forest

  // Derived from the core palette
  "silver-300": "#A3AAA5", // secondary text on command (silver fails there)
  ink: "#080B0A", // input wells, insets
  "gold-300": "#D6BE85", // primary hover
  "gold-700": "#A68A45", // primary pressed
  dawn: "#1A1711", // field colour for Life After Service and Legacy only
  signal: "#D0735A", // form errors only, always with an icon and text
} as const;

export type ColorToken = keyof typeof color;

/** Hairlines are platinum at fixed opacities. */
export const hairline = {
  subtle: 0.06,
  default: 0.12,
  strong: 0.24,
  emphasis: 0.32,
} as const;

/**
 * Text/background pairs the design system allows, with the minimum WCAG
 * contrast each must meet. tokens.test.ts verifies every pair, so a palette
 * change that breaks accessibility fails CI.
 * 4.5 = normal text (AA), 3 = large text and UI components (AA).
 */
export const contrastPairs: ReadonlyArray<{
  fg: ColorToken;
  bg: ColorToken;
  min: 3 | 4.5 | 7;
  use: string;
}> = [
  { fg: "platinum", bg: "obsidian", min: 7, use: "primary text" },
  { fg: "platinum", bg: "forest", min: 7, use: "primary text on panels" },
  { fg: "platinum", bg: "command", min: 7, use: "primary text on selected" },
  { fg: "platinum", bg: "dawn", min: 7, use: "primary text, after service" },
  { fg: "silver", bg: "obsidian", min: 4.5, use: "secondary text" },
  { fg: "silver", bg: "forest", min: 4.5, use: "secondary text on panels" },
  { fg: "silver-300", bg: "command", min: 4.5, use: "secondary text on selected" },
  { fg: "gold", bg: "obsidian", min: 4.5, use: "gold labels, focus ring" },
  { fg: "gold", bg: "forest", min: 4.5, use: "gold on panels" },
  { fg: "obsidian", bg: "gold", min: 4.5, use: "primary button text" },
  { fg: "obsidian", bg: "gold-300", min: 4.5, use: "primary button hover" },
  { fg: "obsidian", bg: "gold-700", min: 4.5, use: "primary button pressed" },
  { fg: "amber", bg: "obsidian", min: 4.5, use: "pending status text" },
  { fg: "signal", bg: "obsidian", min: 4.5, use: "error text" },
  { fg: "signal", bg: "ink", min: 4.5, use: "error text in wells" },
  { fg: "platinum", bg: "ink", min: 7, use: "input text" },
];

/**
 * Pairs that must NOT be used for text. Tested so the rule stays true and
 * documented.
 */
export const forbiddenTextPairs: ReadonlyArray<{ fg: ColorToken; bg: ColorToken }> = [{ fg: "silver", bg: "command" }];

export const font = {
  /** Display, labels, figures. */
  display: {
    variable: "--font-space-grotesk",
    fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  },
  /** All reading text and interface copy. */
  body: {
    variable: "--font-manrope",
    fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  },
} as const;

/**
 * Type scale. Sizes are fluid between `viewport.min` and `viewport.max`
 * (min/max in px). Labels never go below 12px.
 */
export const viewport = { min: 360, max: 1440 } as const;

type TypeStyle = {
  family: keyof typeof font;
  min: number;
  max: number;
  lineHeight: number;
  tracking: string;
  weight: number;
  uppercase?: boolean;
  /** Tabular figures, so numbers align in labels, statuses and data. */
  tabular?: boolean;
};

export const type = {
  statement: {
    family: "display",
    min: 48,
    max: 96,
    lineHeight: 0.95,
    tracking: "-0.02em",
    weight: 500,
    uppercase: true,
  },
  h1: { family: "display", min: 40, max: 72, lineHeight: 1.02, tracking: "-0.02em", weight: 500 },
  h2: { family: "display", min: 32, max: 52, lineHeight: 1.05, tracking: "-0.015em", weight: 500 },
  h3: { family: "display", min: 22, max: 28, lineHeight: 1.2, tracking: "-0.01em", weight: 500 },
  lead: { family: "body", min: 18, max: 20, lineHeight: 1.55, tracking: "0", weight: 400 },
  body: { family: "body", min: 16, max: 17, lineHeight: 1.65, tracking: "0", weight: 400 },
  small: { family: "body", min: 14, max: 15, lineHeight: 1.5, tracking: "0", weight: 500 },
  label: {
    family: "display",
    min: 12,
    max: 12,
    lineHeight: 1.2,
    tracking: "0.14em",
    weight: 500,
    uppercase: true,
    tabular: true,
  },
  figure: { family: "display", min: 40, max: 64, lineHeight: 1, tracking: "-0.02em", weight: 400, tabular: true },
  data: { family: "display", min: 14, max: 16, lineHeight: 1.3, tracking: "0", weight: 400, tabular: true },
} as const satisfies Record<string, TypeStyle>;

export type TypeToken = keyof typeof type;

/** Maximum reading measure. */
export const measure = { body: "62ch", lead: "56ch" } as const;

/** 4px base unit. Tailwind's spacing scale uses the same base. */
export const spacing = {
  base: 4,
  scale: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192],
} as const;

/** Breakpoints in px. Below `md` is the mobile layout. */
export const breakpoint = {
  md: 600, // tablet
  lg: 1024, // laptop — the 20-column grid starts here
  nav: 1200, // full navigation bar (six links + CTA need ~950px); menu sheet below
  xl: 1440, // desktop
  "2xl": 1920, // large desktop
} as const;

export const grid = {
  mobile: { columns: 4, gutter: 16, margin: 20 },
  tablet: { columns: 10, gutter: 20, margin: 32 },
  desktop: { columns: 20, gutter: 24, margin: { min: 48, max: 96 } },
  maxContent: 1600,
} as const;

/** Radii: square by default, 2px for controls. Nothing else. */
export const radius = { none: "0", control: "2px" } as const;

/**
 * Shadows fall down-left, away from the upper-right light (light rule 2).
 * No coloured glows.
 */
export const shadow = {
  plate: "inset 0 1px 0 rgb(216 218 214 / 0.05), -8px 16px 40px -16px rgb(0 0 0 / 0.65)",
  well: "inset 0 1px 2px rgb(0 0 0 / 0.6)",
} as const;

/** One easing curve. No bounce, no overshoot. */
export const motion = {
  ease: "cubic-bezier(0.2, 0, 0, 1)",
  duration: {
    micro: 120, // hover, press
    ui: 240, // tabs, drawers, menus
    reveal: 480, // one section entrance
    data: 900, // chart draw, once
    threshold: 1400, // the slit opening to first light: once on the whole site
  },
} as const;

/** Layering. Named so z-index never becomes an arms race. */
export const layer = {
  scene: 0,
  content: 10,
  rail: 20,
  nav: 30,
  sheet: 40,
  skip: 50,
} as const;
