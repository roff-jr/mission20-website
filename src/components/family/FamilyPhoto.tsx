import { photoHeight, photoPath, photos, photoSrcSet, type PhotoId } from "@/config/photos";
import { cx } from "@/lib/cx";

/**
 * One of the family photographs (src/config/photos.ts): AVIF with a WebP
 * fallback, every width in the srcset, real width and height so nothing
 * shifts as it loads. Natural colour, square corners and a hairline frame,
 * no caption: the alt text describes the scene and never names anyone.
 * Near-square and portrait photos sit narrower than landscape ones, so no
 * photo towers over the page.
 */
export function FamilyPhoto({
  id,
  priority = false,
  className,
}: {
  id: PhotoId;
  /** A page header's photo: fetched early, never lazy. */
  priority?: boolean;
  className?: string;
}) {
  const spec = photos[id];
  const fallback = spec.widths[Math.min(1, spec.widths.length - 1)];
  const upright = spec.crop.height >= spec.crop.width * 0.9;
  const sizes = upright ? "(min-width: 40rem) 36rem, 100vw" : "(min-width: 52rem) 48rem, 100vw";
  return (
    <figure className={cx(upright ? "max-w-xl" : "max-w-3xl", "border border-hairline bg-ink", className)}>
      <picture>
        <source type="image/avif" srcSet={photoSrcSet(id, "avif")} sizes={sizes} />
        <img
          src={photoPath(id, fallback, "webp")}
          srcSet={photoSrcSet(id, "webp")}
          sizes={sizes}
          width={fallback}
          height={photoHeight(id, fallback)}
          alt={spec.alt}
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="block h-auto w-full"
        />
      </picture>
    </figure>
  );
}
