import { expect, test } from "@playwright/test";
import { legalDocs, routes } from "../../src/config/routes";
import { benefitCategories, resourceCategories } from "../../src/config/taxonomy";
import { documentsCopy } from "../../src/copy/family";

const paths = [
  ...Object.values(routes).map((r) => r.path),
  ...benefitCategories.map((c) => `/benefits/${c.id}`),
  ...resourceCategories.map((c) => `/resources/${c.id}`),
  ...documentsCopy.checklists.map((l) => `/family/documents/${l.slug}`),
  ...legalDocs.map((d) => `/legal/${d.slug}`),
];

test.describe("phones", () => {
  test.skip(({ isMobile }) => !isMobile, "phone layout only");

  for (const path of paths) {
    test(`${path} never scrolls sideways`, async ({ page }) => {
      await page.goto(path);
      // Compare with the device width, not innerWidth: mobile emulation widens
      // the layout viewport to fit overflowing content, which hides the bug.
      const device = page.viewportSize()!.width;
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(device);
    });
  }

  test("the hero and the debrief show the room on phones", async ({ page }) => {
    await page.goto("/");
    // The desktop stage stays in the DOM (hidden); the phone band is the visible image.
    const hero = page.locator("#service img:visible");
    await expect(hero).toHaveCount(1);
    await hero.scrollIntoViewIfNeeded();
    await expect(hero).toHaveJSProperty("complete", true);
    expect(await hero.evaluate((i: HTMLImageElement) => i.currentSrc)).toMatch(/hero-tall/);
    const debrief = page.locator("#debrief img:visible");
    await debrief.scrollIntoViewIfNeeded();
    await expect(debrief).toBeVisible();
  });

  test("tap targets in the header are at least 44px", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: /menu/i });
    const box = await menu.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
});
