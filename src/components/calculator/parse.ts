/** Whole numbers only (ages, years, months). */
export function parseWhole(input: string, min: number, max: number): number | null {
  const t = input.trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  const n = Number(t);
  return n >= min && n <= max ? n : null;
}

/** Dollar amounts: digits with optional separators and cents. "$4,200" → 4200. */
export function parseMoney(input: string, max = 100_000_000): number | null {
  const t = input.trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const n = Number(t);
  return n <= max ? n : null;
}

/** Percentages for return assumptions: "4", "4.5", "-1". Returns a fraction. */
export function parsePercent(input: string, min: number, max: number): number | null {
  const t = input.trim().replace("−", "-").replace(/%$/, "");
  if (!/^-?\d{1,2}(\.\d{1,2})?$/.test(t)) return null;
  const n = Number(t);
  return n >= min && n <= max ? n / 100 : null;
}
