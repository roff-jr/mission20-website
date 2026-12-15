import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { photoFormats, photoHeight, photoPath, photos, type PhotoId } from "./photos";

const ids = Object.keys(photos) as PhotoId[];
const nameTapes = ["YOUNG", "CAVISTON", "CHRISTENSON", "KRISTENSON"];
const originals = join(process.cwd(), "photos-src");

describe("family photos", () => {
  it("covers the six places in the design", () => {
    expect(ids.sort()).toEqual(
      ["early-retirement", "emergency-leave", "family-home", "family-hub", "request", "transition"].sort(),
    );
  });

  it("describes each photo without naming anyone or calling them a client", () => {
    for (const id of ids) {
      const { alt } = photos[id];
      expect(alt.length, id).toBeGreaterThan(20);
      expect(alt, id).not.toContain("—");
      for (const name of nameTapes) expect(alt.toUpperCase(), id).not.toContain(name);
      expect(alt, id).not.toMatch(/client|customer/i);
    }
  });

  it("records MISSION 20's permission for every photo", () => {
    for (const id of ids) {
      expect(photos[id].permission.holder, id).toBe("MISSION 20");
      expect(photos[id].permission.confirmed, id).toBe("2026-12-15");
    }
  });

  it("blurs something in every photo and keeps widths within the crop", () => {
    for (const id of ids) {
      const { blur, widths, crop } = photos[id];
      expect(blur.length, id).toBeGreaterThan(0);
      expect(
        [...widths].sort((a, b) => a - b),
        id,
      ).toEqual([...widths]);
      expect(Math.max(...widths), id).toBeLessThanOrEqual(crop.width);
    }
  });

  it.skipIf(!existsSync(originals))("crops and blurs inside each original", async () => {
    for (const id of ids) {
      const { source, crop, blur } = photos[id];
      const { width = 0, height = 0 } = await sharp(join(originals, source)).metadata();
      for (const r of [crop, ...blur]) {
        expect(r.left >= 0 && r.top >= 0, id).toBe(true);
        expect(r.left + r.width <= width && r.top + r.height <= height, id).toBe(true);
      }
    }
  });

  it("serves every width in both formats, with no camera data", async () => {
    for (const id of ids) {
      for (const width of photos[id].widths) {
        for (const format of photoFormats) {
          const file = join(process.cwd(), "public", photoPath(id, width, format));
          expect(existsSync(file), file).toBe(true);
          const meta = await sharp(file).metadata();
          expect(meta.exif, file).toBeUndefined();
          expect(meta.width, file).toBe(width);
          expect(meta.height, file).toBe(photoHeight(id, width));
        }
      }
    }
  });
});
