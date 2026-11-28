/**
 * Renders the room's stills from the live scene, in headless Chromium:
 *   public/room/<still>-<width>.avif and .webp
 *
 * The stills are the room on the still tier, the poster the live canvas
 * fades in over, and the images below the fold. Run after changing the scene,
 * its lighting or its shots: `npm run render:stills`. Output is committed.
 *
 * Starts its own development server unless --base <url> points at a running
 * one. Each still is rendered once at its largest width × its supersampling
 * factor, then downsampled to every width (Lanczos) and encoded.
 *
 *   npm run render:stills
 *   npm run render:stills -- --only hero-before
 *   npm run render:stills -- --base http://localhost:3000
 */
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";
import { STILLS_DIR, stillHeight, stillPath, stills, type StillId } from "../src/3d/stills";

const root = process.cwd();
const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

async function startServer(port: number): Promise<{ base: string; server: ChildProcess }> {
  const server = spawn("npx", ["next", "dev", "-p", String(port)], { cwd: root, stdio: "pipe", env: process.env });
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(`${base}/render/room`);
      if (res.ok) return { base, server };
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  server.kill();
  throw new Error("The development server did not start within two minutes.");
}

async function main() {
  const only = arg("only") as StillId | undefined;
  if (only && !(only in stills)) throw new Error(`Unknown still: ${only}. Known: ${Object.keys(stills).join(", ")}`);
  const ids = (only ? [only] : Object.keys(stills)) as StillId[];

  const started = arg("base") ? null : await startServer(3199);
  const base = arg("base") ?? started!.base;
  mkdirSync(join(root, "public", STILLS_DIR), { recursive: true });

  const browser = await chromium.launch();
  try {
    for (const id of ids) {
      const spec = stills[id];
      const width = spec.widths[spec.widths.length - 1];
      const height = stillHeight(id, width);
      const page = await browser.newPage({ viewport: { width, height } });
      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(String(e)));
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      const started = Date.now();
      await page.goto(`${base}/render/room?still=${id}&w=${width}&h=${height}&ss=${spec.supersample}`);
      await page.waitForFunction(() => document.documentElement.dataset.room === "ready", null, { timeout: 180_000 });
      const dataUrl = await page.evaluate(() =>
        (document.querySelector("[data-room-render] canvas") as HTMLCanvasElement).toDataURL("image/png"),
      );
      await page.close();
      if (problems.length) throw new Error(`${id}: ${problems.join("; ")}`);
      const master = Buffer.from(dataUrl.split(",")[1], "base64");

      const sizes: string[] = [];
      for (const w of spec.widths) {
        const resized = sharp(master).resize(w, stillHeight(id, w), { kernel: "lanczos3" });
        const avif = join(root, "public", stillPath(id, w, "avif"));
        const webp = join(root, "public", stillPath(id, w, "webp"));
        await resized.clone().avif({ quality: 64, effort: 7, chromaSubsampling: "4:4:4" }).toFile(avif);
        await resized.clone().webp({ quality: 82, smartSubsample: true, effort: 6 }).toFile(webp);
        sizes.push(
          `${w}: ${Math.round(statSync(avif).size / 1024)} KB avif, ${Math.round(statSync(webp).size / 1024)} KB webp`,
        );
      }
      console.log(`${id} (${((Date.now() - started) / 1000).toFixed(1)}s)\n  ${sizes.join("\n  ")}`);
    }
  } finally {
    await browser.close();
    started?.server.kill();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
