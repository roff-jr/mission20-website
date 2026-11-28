import { stillHeight, stillPath, stills, stillSrcSet, type StillId } from "@/3d/stills";
import { breakpoint } from "@/design/tokens";
import { cx } from "@/lib/cx";

/**
 * A pre-rendered still of the room (src/3d/stills.ts): AVIF with a WebP
 * fallback, every width in the srcset. Optionally art-directed: `narrow` is
 * shown below the md breakpoint. Decorative, so it has no text alternative;
 * the section around it carries the meaning.
 */
export function RoomStill({
  id,
  narrow,
  sizes = "100vw",
  priority = false,
  className,
}: {
  id: StillId;
  narrow?: StillId;
  sizes?: string;
  /** The hero poster: fetched early, never lazy. */
  priority?: boolean;
  className?: string;
}) {
  const wide = `(min-width: ${breakpoint.md}px)`;
  const fallback = narrow ?? id;
  const fbSpec = stills[fallback];
  const fbWidth = fbSpec.widths[Math.min(1, fbSpec.widths.length - 1)];
  return (
    <picture>
      {narrow && <source media={wide} type="image/avif" srcSet={stillSrcSet(id, "avif")} sizes={sizes} />}
      {narrow && <source media={wide} type="image/webp" srcSet={stillSrcSet(id, "webp")} sizes={sizes} />}
      <source type="image/avif" srcSet={stillSrcSet(fallback, "avif")} sizes={sizes} />
      <img
        src={stillPath(fallback, fbWidth, "webp")}
        srcSet={stillSrcSet(fallback, "webp")}
        sizes={sizes}
        width={fbWidth}
        height={stillHeight(fallback, fbWidth)}
        alt=""
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={cx("block size-full object-cover", className)}
      />
    </picture>
  );
}
