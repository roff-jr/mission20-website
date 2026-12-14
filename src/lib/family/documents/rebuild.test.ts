import { PDFDocument, PDFName, PDFString, StandardFonts } from "pdf-lib";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { rebuildDocument } from "./rebuild";

// Every fixture is made here, so the repository holds no binary test files.

const bytes = (b: Buffer | Uint8Array) => new Uint8Array(b);
const text = (b: Uint8Array) => Buffer.from(b).toString("latin1");

async function photo(width: number, height: number, format: "jpeg" | "png" = "jpeg") {
  const img = sharp({ create: { width, height, channels: 3, background: "#8899aa" } });
  return bytes(await (format === "png" ? img.png() : img.jpeg()).toBuffer());
}

async function pdf(pages: number, extras = false) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    doc.addPage([612, 792]).drawText(`Page ${i}`, { x: 72, y: 700, size: 24, font });
  }
  if (extras) {
    doc.addJavaScript("hello", "app.alert('hello');");
    doc.catalog.set(
      PDFName.of("OpenAction"),
      doc.context.obj({ Type: "Action", S: "JavaScript", JS: PDFString.of("app.alert(1)") }),
    );
    await doc.attach(new TextEncoder().encode("not for you"), "note.txt", { mimeType: "text/plain" });
  }
  return doc.save({ useObjectStreams: false });
}

// A one-page PDF whose trailer names a standard security handler with a user
// password that the empty password doesn't satisfy.
function lockedPdf() {
  const hex32 = (seed: number) =>
    Array.from({ length: 32 }, (_, i) => ((seed * 31 + i * 17) & 0xff).toString(16).padStart(2, "0")).join("");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>",
    `<< /Filter /Standard /V 1 /R 2 /O <${hex32(3)}> /U <${hex32(7)}> /P -44 >>`,
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) out += `${String(o).padStart(10, "0")} 00000 n \n`;
  const id = hex32(11).slice(0, 32);
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Encrypt 4 0 R /ID [<${id}> <${id}>] >>\n`;
  out += `startxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}

describe("rebuildDocument", () => {
  it("strips metadata from a photo", async () => {
    const input = bytes(
      await sharp({ create: { width: 64, height: 48, channels: 3, background: "#336699" } })
        .withExif({
          IFD0: { Make: "Phone", Model: "Camera", Copyright: "Someone" },
          IFD3: {
            GPSLatitudeRef: "N",
            GPSLatitude: "38/1 53/1 0/1",
            GPSLongitudeRef: "W",
            GPSLongitude: "77/1 2/1 0/1",
          },
        })
        .jpeg()
        .toBuffer(),
    );
    expect((await sharp(input).metadata()).exif).toBeDefined();

    const out = await rebuildDocument(input, "image/jpeg");
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.mime).toBe("image/jpeg");
    expect((await sharp(out.bytes).metadata()).exif).toBeUndefined();
  });

  it("re-saves a PNG as JPEG", async () => {
    const out = await rebuildDocument(await photo(40, 30, "png"), "image/png");
    expect(out).toMatchObject({ ok: true, mime: "image/jpeg", pages: 1 });
    if (out.ok) expect((await sharp(out.bytes).metadata()).format).toBe("jpeg");
  });

  it("puts a transparent PNG on white, not black", async () => {
    const clear = bytes(
      await sharp({ create: { width: 20, height: 20, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
        .png()
        .toBuffer(),
    );
    const out = await rebuildDocument(clear, "image/png");
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const { data } = await sharp(out.bytes).raw().toBuffer({ resolveWithObject: true });
    expect(Math.min(...data)).toBeGreaterThan(240);
  });

  it("scales a large photo", async () => {
    const out = await rebuildDocument(await photo(4000, 3000), "image/jpeg");
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const meta = await sharp(out.bytes).metadata();
    expect([meta.width, meta.height]).toEqual([3000, 2250]);
  });

  it("scales a panorama", async () => {
    const out = await rebuildDocument(await photo(12000, 4000), "image/jpeg");
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const meta = await sharp(out.bytes).metadata();
    expect([meta.width, meta.height]).toEqual([3000, 1000]);
  }, 30_000);

  it("refuses a decompression bomb", async () => {
    const bomb = bytes(
      await sharp({
        create: { width: 20000, height: 20000, channels: 3, background: "#ffffff" },
        limitInputPixels: false,
      })
        .png({ compressionLevel: 9 })
        .toBuffer(),
    );
    expect(bomb.length).toBeLessThan(10 * 1024 * 1024);
    expect(await rebuildDocument(bomb, "image/png")).toEqual({ ok: false, reason: "unreadable" });
  }, 60_000);

  it("refuses bytes that don't match the type", async () => {
    const png = await photo(10, 10, "png");
    expect(await rebuildDocument(png, "application/pdf")).toEqual({ ok: false, reason: "not-supported" });
    expect(await rebuildDocument(png, "image/jpeg")).toEqual({ ok: false, reason: "not-supported" });
    expect(await rebuildDocument(await pdf(1), "image/jpeg")).toEqual({ ok: false, reason: "not-supported" });
    const heic = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63]);
    expect(await rebuildDocument(heic, "image/jpeg")).toEqual({ ok: false, reason: "not-supported" });
  });

  it("refuses over 10 MB", async () => {
    expect(await rebuildDocument(new Uint8Array(10_485_761), "image/jpeg")).toEqual({
      ok: false,
      reason: "too-large",
    });
  });

  it("redraws a PDF without its script or attachment", async () => {
    const input = await pdf(2, true);
    expect(text(input)).toContain("/JavaScript");
    expect(text(input)).toContain("/EmbeddedFile");

    const out = await rebuildDocument(input, "application/pdf");
    expect(out).toMatchObject({ ok: true, mime: "application/pdf", pages: 2 });
    if (!out.ok) return;
    expect(text(out.bytes)).not.toContain("/JavaScript");
    expect(text(out.bytes)).not.toContain("/EmbeddedFile");
    const rebuilt = await PDFDocument.load(out.bytes);
    expect(rebuilt.getPageCount()).toBe(2);
    expect(rebuilt.getPage(0).getSize()).toEqual({ width: 612, height: 792 });
    // The page is a picture now, and its text was drawn into it (dark pixels on white).
    const page = Buffer.from(out.bytes);
    const start = page.indexOf(Buffer.from([0xff, 0xd8, 0xff]));
    const picture = await sharp(page.subarray(start, page.indexOf("endstream", start))).stats();
    expect(picture.channels[0].min).toBeLessThan(100);
    expect(picture.channels[0].max).toBeGreaterThan(240);
  }, 30_000);

  it("refuses a long PDF", async () => {
    expect(await rebuildDocument(await pdf(21), "application/pdf")).toEqual({ ok: false, reason: "too-many-pages" });
  });

  it("refuses a password-protected PDF", async () => {
    expect(await rebuildDocument(lockedPdf(), "application/pdf")).toEqual({ ok: false, reason: "password" });
  });

  it("refuses garbage", async () => {
    let seed = 7;
    const noise = Array.from({ length: 4000 }, () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) & 0xff);
    const garbage = new Uint8Array([...new TextEncoder().encode("%PDF-1.7\n"), ...noise]);
    expect(await rebuildDocument(garbage, "application/pdf")).toEqual({ ok: false, reason: "unreadable" });
  });
});
