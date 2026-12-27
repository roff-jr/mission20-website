"use client";

import { useSyncExternalStore } from "react";
import { formatMilitaryDate } from "@/lib/dates";

const never = () => () => {};
const two = (n: number) => String(n).padStart(2, "0");

function utc(iso: string, time: boolean) {
  const d = new Date(iso);
  const day = formatMilitaryDate(d.toISOString().slice(0, 10));
  return time ? `${day}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC` : day;
}

function local(iso: string, time: boolean) {
  const d = new Date(iso);
  const day = formatMilitaryDate(`${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`);
  return time ? `${day}, ${new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(d)}` : day;
}

/** "26 DEC 2026, 2:05 PM" in the reader's own time zone. UTC until the page is interactive. */
export function LocalTime({ iso, time = true }: { iso: string; time?: boolean }) {
  const text = useSyncExternalStore(
    never,
    () => local(iso, time),
    () => utc(iso, time),
  );
  return (
    <time dateTime={iso} className="whitespace-nowrap tabular-nums">
      {text}
    </time>
  );
}
