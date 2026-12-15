import sharp from "sharp";
import { describe, expect, it } from "vitest";
import type { PhotoSpec } from "../src/config/photos";
import { processPhoto } from "./process-photos";

// A 400 × 300 grey image with black-and-white stripes where a name tape would be.
async function fixture() {
  const stripes = Buffer.alloc(120 * 40 * 3);
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 120; x++) stripes.fill(x % 4 < 2 ? 0 : 255, (y * 120 + x) * 3, (y * 120 + x) * 3 + 3);
  const raw = { raw: { width: 120, height: 40, channels: 3 as const } };
  return sharp({ create: { width: 400, height: 300, channels: 3, background: "#808080" } })
    .composite([
      { input: stripes, ...raw, left: 100, top: 100 },
      { input: stripes, ...raw, left: 260, top: 230 },
    ])
    .withExif({ IFD0: { Make: "Phone" } })
    .jpeg({ quality: 95 })
    .toBuffer();
}

const block = { left: 100, top: 100, width: 120, height: 40 };

// stats() reads the whole image, so the area is cut out into its own image first.
async function region(image: Buffer, r: typeof block) {
  return sharp(await sharp(image).extract(r).png().toBuffer());
}

async function spread(image: Buffer, r: typeof block) {
  const { channels } = await (await region(image, r)).greyscale().stats();
  return channels[0].stdev;
}

describe("processPhoto", () => {
  const spec: PhotoSpec = {
    id: "test",
    source: "test.jpeg",
    place: "test",
    alt: "A test image with a striped block where a name tape would be.",
    crop: { left: 0, top: 0, width: 400, height: 300 },
    blur: [block],
    widths: [200, 400],
    permission: { holder: "MISSION 20", confirmed: "2026-12-15", scope: "test" },
  };

  it("blurs each region, keeps every width in both formats and drops camera data", async () => {
    const input = await fixture();
    const before = await spread(input, block);
    const out = await processPhoto(spec, input);

    expect(out.map((o) => `${o.width}.${o.format}`).sort()).toEqual(
      ["200.avif", "200.webp", "400.avif", "400.webp"].sort(),
    );
    for (const o of out) expect((await sharp(o.data).metadata()).exif).toBeUndefined();

    const full = out.find((o) => o.width === 400 && o.format === "webp")!;
    expect(await spread(full.data, block)).toBeLessThan(before * 0.3);
  });

  it("leaves everything outside the blurred areas as it was", async () => {
    const input = await fixture();
    const sharpBlock = { left: 260, top: 230, width: 120, height: 40 };
    const out = await processPhoto(
      { ...spec, blur: [block, { left: 20, top: 200, width: 60, height: 40, shape: "oval" }], widths: [400] },
      input,
    );
    const webp = out.find((o) => o.format === "webp")!;
    expect(await spread(webp.data, sharpBlock)).toBeGreaterThan((await spread(input, sharpBlock)) * 0.85);
    const { channels } = await (await region(webp.data, { left: 0, top: 0, width: 60, height: 60 })).stats();
    for (const c of channels.slice(0, 3)) expect(Math.abs(c.mean - 128)).toBeLessThan(6);
  });

  it("crops before resizing", async () => {
    const out = await processPhoto(
      { ...spec, crop: { left: 50, top: 50, width: 300, height: 200 }, widths: [150] },
      await fixture(),
    );
    const meta = await sharp(out[0].data).metadata();
    expect([meta.width, meta.height]).toEqual([150, 100]);
  });
});
