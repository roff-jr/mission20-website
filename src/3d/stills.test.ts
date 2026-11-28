import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { stillFormats, stillHeight, stillPath, stills, type StillId } from "./stills";

/**
 * The committed stills (npm run render:stills) must match their specs, stay
 * small, and keep the rules the 3D scene is held to.
 */
const ids = Object.keys(stills) as StillId[];
const file = (id: StillId, w: number, f: (typeof stillFormats)[number]) =>
  join(process.cwd(), "public", stillPath(id, w, f));

describe("rendered stills", () => {
  it("exist for every still, width and format, at the right size", async () => {
    for (const id of ids) {
      for (const w of stills[id].widths) {
        for (const f of stillFormats) {
          const path = file(id, w, f);
          expect(existsSync(path), `${path} is missing: run npm run render:stills`).toBe(true);
          const meta = await sharp(path).metadata();
          expect([meta.width, meta.height]).toEqual([w, stillHeight(id, w)]);
        }
      }
    }
  });

  it("stay within the image budget (AVIF under 80 KB, WebP under 120 KB at any width)", () => {
    for (const id of ids) {
      for (const w of stills[id].widths) {
        expect(statSync(file(id, w, "avif")).size).toBeLessThan(80 * 1024);
        expect(statSync(file(id, w, "webp")).size).toBeLessThan(120 * 1024);
      }
    }
  });

  it("keep the top band dark, so the navigation over them stays legible", async () => {
    for (const id of ids) {
      const w = stills[id].widths[0];
      const h = stillHeight(id, w);
      const band = Math.round(h * 0.1);
      const { data, info } = await sharp(file(id, w, "avif"))
        .extract({ left: 0, top: 0, width: w, height: band })
        .raw()
        .toBuffer({ resolveWithObject: true });
      let sum = 0;
      for (let i = 0; i < data.length; i += info.channels) {
        sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      }
      const mean = sum / (data.length / info.channels) / 255;
      // Platinum text needs the band near obsidian (#0B0F0D is about 0.05 luma).
      expect(mean, id).toBeLessThan(0.09);
    }
  });
});
