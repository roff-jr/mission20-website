import { expect, test } from "@playwright/test";

test("the Red Cross route comes before anything else on the family hub", async ({ page }) => {
  await page.goto("/family");
  const panel = page.getByRole("complementary", { name: /seriously ill, dying or has died/ });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("link", { name: /1-877-272-7337/ })).toHaveAttribute("href", "tel:+18772727337");
});

test("checklist ticks stay on this device and can be cleared", async ({ page }) => {
  await page.goto("/family/documents/emergency-information");
  const main = page.getByRole("main");
  const first = main.getByRole("checkbox").first();
  await expect(main.getByRole("status")).toHaveText("0 of 6 ticked");

  await first.check();
  await expect(main.getByRole("status")).toHaveText("1 of 6 ticked");
  const stored = await page.evaluate(() => localStorage.getItem("m20.family.checklists.v1"));
  expect(JSON.parse(stored!)).toEqual({ "emergency-information": [expect.stringContaining("full legal name")] });

  await page.reload();
  await expect(main.getByRole("checkbox").first()).toBeChecked();

  await main.getByRole("button", { name: "Clear my ticks" }).click();
  await expect(main.getByRole("checkbox").first()).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem("m20.family.checklists.v1"))).toBe("{}");
});

test.describe("desktop header", () => {
  test.skip(({ isMobile }) => isMobile, "the header action is in the menu on phones");

  test("the header action follows the section", async ({ page }) => {
    await page.goto("/");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "Start your mission" })).toBeVisible();

    await page.goto("/family/emergency-leave");
    const action = header.getByRole("link", { name: "Get family assistance" });
    await expect(action).toBeVisible();
    await expect(action).toHaveAttribute("href", "/family/request");
    await expect(
      header.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Family Assistance" }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("header at the navigation breakpoint", () => {
  test.skip(({ isMobile }) => isMobile, "desktop navigation only");

  for (const width of [1200, 1440]) {
    test(`the primary navigation clears the logo and the action at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/contact");
      const header = page.getByRole("banner");
      const logo = (await header.getByRole("link", { name: "MISSION 20, home" }).boundingBox())!;
      const links = header.getByRole("navigation", { name: "Primary" }).getByRole("link");
      const first = (await links.first().boundingBox())!;
      const last = (await links.last().boundingBox())!;
      const action = (await header.getByRole("link", { name: "Start your mission" }).boundingBox())!;
      expect(first.x).toBeGreaterThan(logo.x + logo.width + 16);
      expect(last.x + last.width).toBeLessThan(action.x - 16);
    });
  }
});

test("family pages never ask for identifiers and say a message isn't an application", async ({ page }) => {
  await page.goto("/family/request");
  const main = page.getByRole("main");
  await expect(main).toContainText("isn't an official military application or request");
  await expect(main.locator("input, textarea, select")).toHaveCount(0);
});
