/**
 * Turns MISSION 20's supplied originals (photos-src/, never committed) into
 * the files the site serves (public/photos/). Each blur rectangle is blurred
 * on the original first, then the photo is cropped and resized, and encoded
 * to AVIF and WebP with no camera data. Run: npm run photos
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { PHOTOS_DIR, photoFormats, photos, type PhotoFormat, type PhotoSpec } from "../src/config/photos";

export async function processPhoto(
  spec: PhotoSpec,
  input: Buffer,
): Promise<{ width: number; format: PhotoFormat; data: Buffer }[]> {
  const { data: pixels, info } = await sharp(input).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const rgb = { raw: { width: w, height: h, channels: 3 as const } };

  // Each area is blurred hard, then mixed in through a feathered mask, so it
  // reads like an out-of-focus patch rather than a pasted rectangle. The mask
  // is grown by the feather first, so the area itself is fully covered. The
  // mix is done here, pixel by pixel: outside the mask nothing changes.
  for (const r of spec.blur) {
    const sigma = Math.max(10, Math.min(r.width, r.height) / 3);
    const feather = Math.max(6, Math.round(Math.min(r.width, r.height) / 5));
    const x = r.left - feather;
    const y = r.top - feather;
    const rw = r.width + 2 * feather;
    const rh = r.height + 2 * feather;
    const shape =
      r.shape === "oval"
        ? `<ellipse cx="${x + rw / 2}" cy="${y + rh / 2}" rx="${rw / 2}" ry="${rh / 2}" fill="#fff"/>`
        : `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="${feather}" fill="#fff"/>`;
    const mask = await sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/>${shape}</svg>`,
      ),
    )
      .resize(w, h)
      .blur(feather / 2)
      .removeAlpha()
      .extractChannel(0)
      .raw()
      .toBuffer();
    const soft = await sharp(pixels, rgb).blur(sigma).raw().toBuffer();
    for (let i = 0; i < w * h; i++) {
      const a = mask[i] / 255;
      if (a === 0) continue;
      for (let c = 0; c < 3; c++) {
        const k = i * 3 + c;
        pixels[k] = Math.round(pixels[k] * (1 - a) + soft[k] * a);
      }
    }
  }
  const cropped = await sharp(pixels, rgb).extract(spec.crop).png().toBuffer();

  const out: { width: number; format: PhotoFormat; data: Buffer }[] = [];
  for (const width of spec.widths) {
    const height = Math.round((width * spec.crop.height) / spec.crop.width);
    const resized = sharp(cropped).resize({ width, height, fit: "cover" });
    out.push({
      width,
      format: "avif",
      data: await resized
        .clone()
        .avif({ quality: spec.avifQuality ?? 55 })
        .toBuffer(),
    });
    out.push({ width, format: "webp", data: await resized.clone().webp({ quality: 78 }).toBuffer() });
  }
  return out;
}

async function main() {
  const root = process.cwd();
  const outDir = join(root, "public", PHOTOS_DIR);
  mkdirSync(outDir, { recursive: true });
  for (const spec of Object.values(photos)) {
    const input = readFileSync(join(root, "photos-src", spec.source));
    for (const { width, format, data } of await processPhoto(spec, input)) {
      writeFileSync(join(outDir, `${spec.id}-${width}.${format}`), data);
    }
    console.log(`photos: ${spec.id} (${spec.widths.join(", ")}) × ${photoFormats.join(", ")}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
