import { GAP_RATIO } from "@/design/brand";
import { Mark } from "./Mark";

/**
 * Horizontal lockup. The space between MISSION and 20 equals the mark's gap
 * at the rendered size. Phase 02 refines spacing and optical sizes.
 */
export function Wordmark({ markSize = 18 }: { markSize?: number }) {
  return (
    <span className="inline-flex items-center gap-3 text-platinum">
      <Mark size={markSize} />
      <span className="font-display text-[0.9375rem] leading-none font-medium tracking-[0.06em] uppercase">
        Mission
        {/* A real space (kept for copy/paste and screen readers) at the gap's width. */}
        <span style={{ display: "inline-block", width: markSize * GAP_RATIO }}> </span>
        <span className="tabular-nums">20</span>
      </span>
    </span>
  );
}
