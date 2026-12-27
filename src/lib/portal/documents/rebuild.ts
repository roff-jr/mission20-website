/**
 * The safety check for uploaded papers. Nothing an applicant uploads is stored
 * as sent: an image is decoded and saved again as a plain JPEG (metadata,
 * location and anything hidden in the file are dropped), and a PDF is drawn
 * page by page and rebuilt from those pictures (scripts, attachments, forms
 * and links don't survive). If a file can't be drawn, it is refused.
 *
 * Runs on the server only, on Vercel's Node runtime. pdfjs-dist and
 * @napi-rs/canvas stay unbundled (next.config.ts), and the folders pdf.js
 * reads at run time are traced into the deployment with it.
 */
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { portalLimits, type DocumentRejectReason } from "@/config/portal";

export type DeclaredMime = "application/pdf" | "image/jpeg" | "image/png";

export type Rebuilt =
  | { ok: true; bytes: Uint8Array; mime: "application/pdf" | "image/jpeg"; pages: number }
  | { ok: false; reason: Exclude<DocumentRejectReason, "interrupted"> };

/** Longer side of a rebuilt image or page, in pixels. */
const MAX_SIDE = 3000;
const JPEG_QUALITY = 85;
/** PDF pages are drawn at this resolution, unless that would pass MAX_SIDE. */
const PDF_DPI = 150;
/** Width × height a picture may claim before anything is decoded (48 MP phone panoramas fit). */
const MAX_INPUT_PIXELS = 50_000_000;

const signatures: Record<DeclaredMime, readonly number[]> = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
};

// No cached decoded pixels lingering between requests.
sharp.cache(false);

export async function rebuildDocument(input: Uint8Array, declared: DeclaredMime): Promise<Rebuilt> {
  if (input.byteLength > portalLimits.documentBytes) return { ok: false, reason: "too-large" };
  const signature = signatures[declared];
  if (!signature || !signature.every((b, i) => input[i] === b)) return { ok: false, reason: "not-supported" };
  return declared === "application/pdf" ? rebuildPdf(input) : rebuildImage(input);
}

async function rebuildImage(input: Uint8Array): Promise<Rebuilt> {
  try {
    // limitInputPixels is checked against the header before decoding, which
    // is what stops a small file that claims to be a huge picture.
    // failOn "error": a phone photo with a harmless libjpeg warning still goes through.
    const data = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: "error" })
      .rotate()
      .flatten({ background: "#ffffff" })
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: JPEG_QUALITY })
      .toBuffer();
    return { ok: true, bytes: new Uint8Array(data), mime: "image/jpeg", pages: 1 };
  } catch {
    return { ok: false, reason: "unreadable" };
  }
}

// process.cwd() is the project root locally and on Vercel; a require.resolve
// here would be rewritten by the bundler.
const pdfjsRoot = join(process.cwd(), "node_modules", "pdfjs-dist");
const pdfjsData = {
  standardFontDataUrl: join(pdfjsRoot, "standard_fonts") + "/",
  cMapUrl: join(pdfjsRoot, "cmaps") + "/",
  wasmUrl: join(pdfjsRoot, "wasm") + "/",
  iccUrl: join(pdfjsRoot, "iccs") + "/",
};

async function rebuildPdf(input: Uint8Array): Promise<Rebuilt> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const { createCanvas } = await import("@napi-rs/canvas");

  const task = pdfjs.getDocument({
    data: input.slice(), // pdf.js may take ownership of the buffer
    ...pdfjsData,
    cMapPacked: true,
    maxImageSize: MAX_INPUT_PIXELS,
    enableXfa: false,
    useSystemFonts: false,
    disableFontFace: true,
    verbosity: pdfjs.VerbosityLevel.ERRORS,
  });
  let source: Awaited<typeof task.promise>;
  try {
    source = await task.promise;
  } catch (error) {
    await task.destroy();
    const name = (error as { name?: string } | null)?.name;
    return { ok: false, reason: name === "PasswordException" ? "password" : "unreadable" };
  }

  try {
    if (source.numPages > portalLimits.documentPages) return { ok: false, reason: "too-many-pages" };
    const out = await PDFDocument.create();
    for (let n = 1; n <= source.numPages; n++) {
      const page = await source.getPage(n);
      const size = page.getViewport({ scale: 1 }); // points, with the page's rotation applied
      const scale = Math.min(PDF_DPI / 72, MAX_SIDE / Math.max(size.width, size.height));
      const viewport = page.getViewport({ scale });
      const canvas = createCanvas(Math.max(1, Math.ceil(viewport.width)), Math.max(1, Math.ceil(viewport.height)));
      await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
      const image = await out.embedJpg(await canvas.encode("jpeg", JPEG_QUALITY));
      out.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
      page.cleanup();
    }
    // Plain (uncompressed) object dictionaries, so what the file contains can be read and checked.
    const bytes = await out.save({ useObjectStreams: false });
    return { ok: true, bytes, mime: "application/pdf", pages: source.numPages };
  } catch {
    return { ok: false, reason: "unreadable" };
  } finally {
    await task.destroy();
  }
}
