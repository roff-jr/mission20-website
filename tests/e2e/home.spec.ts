import { expect, test } from "@playwright/test";
import { photos, type PhotoId } from "../../src/config/photos";

const ids = Object.keys(photos) as PhotoId[];

test.describe("homepage", () => {
  test("the hero states the mission and offers one primary action, by email", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("a way home");
    const primary = page
      .getByRole("main")
      .getByRole("link", { name: /Speak with our team/ })
      .first();
    await expect(primary).toHaveAttribute("href", /^mailto:o20mission@outlook\.com\?subject=/);
  });

  test("each of the six services opens an email with its own subject", async ({ page }) => {
    await page.goto("/");
    const links = page.locator("#services").getByRole("link", { name: /Discuss this service/ });
    await expect(links).toHaveCount(6);
    const subjects = await links.evaluateAll((as) =>
      as.map((a) => new URL((a as HTMLAnchorElement).href).searchParams.get("subject")),
    );
    expect(new Set(subjects).size).toBe(6);
  });

  test("every photo comes from this site, is described and loads", async ({ page }) => {
    await page.goto("/");
    for (const id of ids) {
      const img = page.getByRole("main").getByRole("img", { name: photos[id].alt });
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth), id).toBeGreaterThan(0);
      const origin = await img.evaluate((el: HTMLImageElement) => new URL(el.currentSrc).origin);
      expect(origin, id).toBe(new URL(page.url()).origin);
    }
  });

  test("the hero photo loads straight away and the rest wait until they're scrolled to", async ({ page }) => {
    await page.goto("/");
    for (const id of ids) {
      const img = page.getByRole("main").getByRole("img", { name: photos[id].alt });
      await expect(img, id).toHaveAttribute("loading", id === "hero" ? "eager" : "lazy");
    }
  });

  test("the questions open, and none promises an outcome", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Can MISSION 20 guarantee early retirement or military leave?").click();
    await expect(page.getByText(/We do not promise approvals or outcomes/)).toBeVisible();
  });

  test("the page says MISSION 20 is independent of the military and isn't a law firm", async ({ page }) => {
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main).toContainText("not affiliated with or endorsed by the U.S. Department of Defense");
    await expect(main).toContainText("not a law firm");
  });
});
