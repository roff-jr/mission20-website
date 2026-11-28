import { getLockup, type LockupVariant } from "@/design/lockups";

type LogoProps = {
  variant?: LockupVariant;
  /** Rendered height in px. Width follows the lockup's proportions. */
  height: number;
  /** Accessible name. Pass "" when the logo sits inside a link that has its own name. */
  title?: string;
  /**
   * Scale down to fit a container of known width (tiles, panels). Leave off
   * inside shrink-to-fit parents such as links in a flex row, where a
   * percentage max-width would collapse the logo.
   */
  fluid?: boolean;
  className?: string;
};

/**
 * The MISSION 20 logo, rendered from the same geometry as the brand files in
 * public/brand. Inherits text colour, so it is monochrome by construction.
 */
export function Logo({ variant = "primary", height, title, fluid, className }: LogoProps) {
  const lockup = getLockup(variant);
  const width = (lockup.width / lockup.height) * height;
  const name = title ?? lockup.label;
  return (
    <svg
      viewBox={`0 0 ${lockup.width} ${lockup.height}`}
      width={Math.round(width * 100) / 100}
      height={height}
      className={[fluid && "h-auto max-w-full", className].filter(Boolean).join(" ")}
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={name ? undefined : true}
      focusable="false"
      fill="currentColor"
      // Bounds are tight to the ink; without this, pixel snapping at fractional
      // positions can shave the curve of the final "0".
      overflow="visible"
    >
      {lockup.shapes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          transform={
            s.x === 0 && s.y === 0 && s.scale === 1
              ? undefined
              : `translate(${s.x} ${s.y})${s.scale === 1 ? "" : ` scale(${s.scale})`}`
          }
        />
      ))}
      {lockup.rects.map((r, i) => (
        <rect key={`r${i}`} x={r.x} y={r.y} width={r.width} height={r.height} />
      ))}
    </svg>
  );
}
