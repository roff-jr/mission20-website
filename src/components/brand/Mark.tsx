import { MARK_GRID, markPath } from "@/design/brand";

type MarkProps = {
  size?: number;
  /** Accessible name. Omit when the mark sits next to visible text. */
  title?: string;
  className?: string;
};

/** The MISSION 20 mark: two pillars and the gap. Inherits text colour. */
export function Mark({ size = 24, title, className }: MarkProps) {
  return (
    <svg
      viewBox={`0 0 ${MARK_GRID} ${MARK_GRID}`}
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      overflow="visible"
    >
      <path fill="currentColor" d={markPath} />
    </svg>
  );
}
