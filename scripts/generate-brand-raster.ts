/**
 * Raster icons, rendered from the same geometry in headless Chromium:
 *   src/app/favicon.ico        16, 32, 48 (pixel-fitted), for older browsers
 *   src/app/apple-icon.png     180, for iOS home screens
 *   public/brand/icon-192.png, icon-512.png, icon-maskable-512.png (manifest)
 * Run after changing the mark: `npm run generate:raster`. Output is committed.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import { chromium } from "playwright";
import { rasterIconSvg } from "../src/design/favicon";

const root = process.cwd();

/** ICO container holding PNG images (supported by every current browser). */
function ico(images: Array<{ size: number; png: Buffer }>): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

/**
 * Encodes raw RGBA pixels as a PNG with colour type 6 (RGBA). Chromium's own
 * encoder drops the alpha channel for fully opaque images, and ICO readers
 * (including Turbopack's) require RGBA entries.
 */
function encodeRgbaPng(width: number, height: number, rgba: Uint8Array): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // bit depth
  ihdr.writeUInt8(6, 9); // colour type: RGBA
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.setContent("<html><body></body></html>");
  const render = async (size: number, padding: number) => {
    const svg = rasterIconSvg(size, padding);
    const pixels: number[] = await page.evaluate(
      async ({ svg, size }) => {
        const img = new Image();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, size, size);
        return Array.from(ctx.getImageData(0, 0, size, size).data);
      },
      { svg, size },
    );
    return encodeRgbaPng(size, size, Uint8Array.from(pixels));
  };

  const icoImages = [];
  for (const [size, padding] of [
    [16, 2],
    [32, 3],
    [48, 5],
  ] as const) {
    icoImages.push({ size, png: await render(size, padding) });
  }
  writeFileSync(join(root, "src/app/favicon.ico"), ico(icoImages));
  writeFileSync(join(root, "src/app/apple-icon.png"), await render(180, 40));
  writeFileSync(join(root, "public/brand/icon-192.png"), await render(192, 42));
  writeFileSync(join(root, "public/brand/icon-512.png"), await render(512, 112));
  // Maskable: the mark stays inside the central safe zone when cropped to a circle.
  writeFileSync(join(root, "public/brand/icon-maskable-512.png"), await render(512, 128));

  await browser.close();
  console.log("brand: favicon.ico, apple-icon.png, manifest icons");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
