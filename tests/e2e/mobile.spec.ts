import { expect, test } from "@playwright/test";
import { legalDocs, routes } from "../../src/config/routes";
import { benefitCategories, resourceCategories } from "../../src/config/taxonomy";

const paths = [
  ...Object.values(routes).map((r) => r.path),
  ...benefitCategories.map((c) => `/benefits/${c.id}`),
  ...resourceCategories.map((c) => `/resources/${c.id}`),
  ...legalDocs.map((d) => `/legal/${d.slug}`),
];

test.describe("phones", () => {
  test.skip(({ isMobile }) => !isMobile, "phone layout only");

  for (const path of paths) {
    test(`${path} never scrolls sideways`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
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
