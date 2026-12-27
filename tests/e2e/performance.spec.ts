import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

/**
 * Performance budgets, measured against the production build. Margins over
 * today's figures are deliberate: a change that crosses one should be a
 * decision, not an accident (docs/architecture.md, ADR-021).
 */
const BUDGET = {
  /** JavaScript (gzipped) downloaded by the time the page has loaded, before idle prefetching. */
  jsAtLoadKB: 190,
  /** Images on first load (the hero photo is 28 KB on a desktop, 48 KB on a phone). */
  imagesAtLoadKB: 60,
  cls: 0.02,
  lcpMs: 2500,
  /** The live 3D chunk (full and lite tiers only). */
  threeChunkKB: 160,
};

for (const path of ["/", "/about", "/contact"]) {
  test(`${path} stays within its budgets`, async ({ page }) => {
    let js = 0;
    let images = 0;
    let loaded = false;
    page.on("response", async (r) => {
      if (loaded) return;
      try {
        const type = r.request().resourceType();
        if (type === "script") js += gzipSync(await r.body()).length;
        if (type === "image") images += (await r.body()).length;
      } catch {
        // redirects and aborted prefetches have no body
      }
    });
    await page.goto(path, { waitUntil: "load" });
    loaded = true;
    const { lcp, cls } = await page.evaluate(
      () =>
        new Promise<{ lcp: number; cls: number }>((resolve) => {
          let lcp = 0;
          let cls = 0;
          new PerformanceObserver((l) => l.getEntries().forEach((e) => (lcp = e.startTime))).observe({
            type: "largest-contentful-paint",
            buffered: true,
          });
          new PerformanceObserver((l) =>
            l.getEntries().forEach((e) => {
              const shift = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
              if (!shift.hadRecentInput) cls += shift.value;
            }),
          ).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve({ lcp, cls }), 1200);
        }),
    );
    expect(js / 1024, "JavaScript at load (KB, gzipped)").toBeLessThan(BUDGET.jsAtLoadKB);
    expect(images / 1024, "images at load (KB)").toBeLessThan(BUDGET.imagesAtLoadKB);
    expect(cls, "cumulative layout shift").toBeLessThan(BUDGET.cls);
    expect(lcp, "largest contentful paint (ms, local)").toBeLessThan(BUDGET.lcpMs);
  });
}

test("the live 3D chunk stays within budget", async ({}, info) => {
  test.skip(info.project.name !== "desktop", "a build check; once is enough");
  const dir = join(process.cwd(), ".next", "static", "chunks");
  const chunks = readdirSync(dir).filter((f) => f.endsWith(".js"));
  const three = chunks.filter((f) => readFileSync(join(dir, f), "utf8").includes("__THREE__"));
  expect(three, "exactly one chunk carries three.js").toHaveLength(1);
  const kb = gzipSync(readFileSync(join(dir, three[0]))).length / 1024;
  expect(kb).toBeLessThan(BUDGET.threeChunkKB);
});
