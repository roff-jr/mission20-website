import { formatLongDate } from "@/lib/dates";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Military-style date: "28 NOV 2026". The text stays "28 Nov 2026" in the
 * DOM (uppercase is visual), so screen readers say the month rather than
 * spelling it, and the full date is in the accessible name.
 */
export function DateStamp({ iso, className }: { iso: string; className?: string }) {
  const [y, m, d] = iso.split("-");
  return (
    <time dateTime={iso} title={formatLongDate(iso)} className={className}>
      <span className="uppercase tabular-nums">
        {d} {MONTHS[Number(m) - 1]} {y}
      </span>
    </time>
  );
}
