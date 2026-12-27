import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

const tones = {
  /** Something went wrong or needs doing. */
  attention: "border-t-amber",
  /** A hard stop: don't go on until you've read this. */
  stop: "border-t-signal",
  /** Neutral information about where things stand. */
  info: "border-t-gold",
} as const;

/** A short boxed message. Errors announce themselves; information doesn't. */
export function Notice({
  tone = "info",
  children,
  className,
  live,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
  className?: string;
  /** Override the default: alerts for attention and stop, nothing for info. */
  live?: "alert" | "status" | "none";
}) {
  const role = (live ?? (tone === "info" ? "none" : "alert")) === "none" ? undefined : (live ?? "alert");
  return (
    <div
      role={role}
      className={cx("border border-hairline border-t-2 bg-forest px-5 py-4 text-platinum", tones[tone], className)}
    >
      {children}
    </div>
  );
}
