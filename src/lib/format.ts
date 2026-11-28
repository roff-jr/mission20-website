/** Number formatting for figures shown to visitors. Rounded on purpose: false precision implies certainty. */
const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

/** "$1,150" */
export function usd(n: number): string {
  return whole.format(Math.round(n));
}

/** "$1.2M", "$480K" */
export function usdCompact(n: number): string {
  return compact.format(n);
}

/** Rounds to a sensible step for display: $10 under $1k, $100 under $10k, $1,000 above. */
export function roundForDisplay(n: number): number {
  const step = Math.abs(n) < 1_000 ? 10 : Math.abs(n) < 10_000 ? 100 : 1_000;
  return Math.round(n / step) * step;
}
