import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

/**
 * Surfaces. Square corners; depth from one light direction, never from colour
 * blocks or glows.
 *   panel   · contained content (one per section at most)
 *   well    · inset: inputs, calculation areas
 *   command · selected / active area
 */
export type PanelTone = "panel" | "well" | "command";

const tones: Record<PanelTone, string> = {
  panel: "border border-hairline bg-forest shadow-plate",
  well: "border border-hairline-strong bg-ink shadow-well",
  command: "border border-hairline-strong bg-command",
};

export function Panel({ tone = "panel", className, ...rest }: ComponentProps<"div"> & { tone?: PanelTone }) {
  return <div className={cx(tones[tone], className)} {...rest} />;
}
