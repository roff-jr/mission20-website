/**
 * MISSION 20 icon set. 24 × 24 grid, 1.5px stroke, square caps, mitred joins.
 * Every angle is 90° or 45° (the angle of the mark's cut). Rounded forms only
 * where the object is round (search lens, clock face, lock shackle).
 *
 * Icons support labels; they rarely replace them.
 */
export type IconDef = {
  paths: readonly string[];
  circles?: ReadonlyArray<readonly [cx: number, cy: number, r: number]>;
};

export const icons = {
  "arrow-right": { paths: ["M4 12h15", "M13 6l6 6-6 6"] },
  "arrow-left": { paths: ["M20 12H5", "M11 6l-6 6 6 6"] },
  "arrow-down": { paths: ["M12 4v15", "M6 13l6 6 6-6"] },
  external: { paths: ["M7 17L17 7", "M9 7h8v8"] },
  "chevron-down": { paths: ["M6 9l6 6 6-6"] },
  "chevron-right": { paths: ["M9 6l6 6-6 6"] },
  close: { paths: ["M6 6l12 12", "M18 6L6 18"] },
  menu: { paths: ["M4 9h16", "M4 15h16"] },
  plus: { paths: ["M12 5v14", "M5 12h14"] },
  minus: { paths: ["M5 12h14"] },
  check: { paths: ["M5 12l5 5 9-9"] },
  attention: { paths: ["M12 3l9 9-9 9-9-9z", "M12 8v4.5", "M12 15.75v.5"] },
  info: { paths: ["M4.75 4.75h14.5v14.5H4.75z", "M12 11v5.5", "M12 7.75v.5"] },
  search: { paths: ["M15 15l5 5"], circles: [[10.5, 10.5, 6]] },
  filter: { paths: ["M4 7h16", "M7 12h10", "M10 17h4"] },
  calendar: { paths: ["M4.75 6.75h14.5v12.5H4.75z", "M4.75 10.75h14.5", "M8.75 3.75v4", "M15.25 3.75v4"] },
  document: { paths: ["M6.75 3.75h7.5l5 5v11.5H6.75z", "M14.25 3.75v5h5"] },
  print: { paths: ["M7.75 9.25v-5.5h8.5v5.5", "M5.75 16.25h-1v-7h14.5v7h-1", "M7.75 13.75h8.5v6.5h-8.5z"] },
  download: { paths: ["M12 4v11", "M7 10l5 5 5-5", "M5 19.25h14"] },
  lock: { paths: ["M6.75 10.75h10.5v8.5H6.75z", "M9.25 10.75v-3a2.75 2.75 0 0 1 5.5 0v3"] },
  clock: { paths: ["M12 7.5V12l3 3"], circles: [[12, 12, 8]] },
  drawer: { paths: ["M4.75 4.75h14.5v14.5H4.75z", "M4.75 12h14.5", "M10 8.25h4", "M10 15.75h4"] },
  mail: { paths: ["M4.75 5.75h14.5v12.5H4.75z", "M4.75 5.75L12 13l7.25-7.25"] },
} as const satisfies Record<string, IconDef>;

export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as IconName[];
