import { photoHeight, photoPath, photos, photoSrcSet, type PhotoId } from "@/config/photos";

/**
 * One of the homepage photographs (src/config/photos.ts), served from this
 * site: AVIF with a WebP fallback and every width in the srcset. The frame
 * around it sizes and crops it, so the picture element steps aside
 * (display: contents) and the frame's own `img` rules apply unchanged.
 */
export function HomePhoto({ id, sizes, priority = false }: { id: PhotoId; sizes: string; priority?: boolean }) {
  const spec = photos[id];
  const fallback = spec.widths[Math.min(1, spec.widths.length - 1)];
  return (
    <picture className="contents">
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
      />
    </picture>
  );
}
