/**
 * Date helpers for ISO date strings (YYYY-MM-DD). All arithmetic is in UTC,
 * so a date never shifts by a day between server and browser.
 */

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function parts(iso: string): [number, number, number] {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Expected YYYY-MM-DD, got "${iso}"`);
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    throw new Error(`"${iso}" is not a real calendar date`);
  }
  return [y, m, d];
}

/** Military-style date used across the site: "28 NOV 2026". */
export function formatMilitaryDate(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
}

/** Spoken form for screen readers and `<time>` labels: "28 November 2026". */
export function formatLongDate(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = parts(iso);
  return toIsoDate(new Date(Date.UTC(y, m - 1, d + days)));
}

export function addMonths(iso: string, months: number): string {
  const [y, m, d] = parts(iso);
  // Clamp to the last day of the target month (31 JAN + 1 month = 28/29 FEB).
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return toIsoDate(new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))));
}

/** ISO date strings compare correctly as strings; this makes intent explicit. */
export function isBefore(a: string, b: string): boolean {
  parts(a);
  parts(b);
  return a < b;
}
