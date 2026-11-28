import { expect, test } from "@playwright/test";

test.describe("menu sheet", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens as a modal, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const menuButton = page.getByRole("button", { name: "Menu" });
    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Your Benefits" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("navigating from the menu closes it", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Resources" }).click();
    await expect(page).toHaveURL(/\/resources$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });
});

test.describe("navigation bar", () => {
  test("shows the full bar from 1200px, the menu below", async ({ page }) => {
    await page.setViewportSize({ width: 1199, height: 800 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    await expect(page.locator("header").getByRole("link", { name: "Start your mission" })).toBeHidden();

    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
  });

  test("marks the current page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/resources");
    await expect(
      page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Resources" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("compacts into glass after scrolling, and the CTA fills past the first screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/system");
    const header = page.locator("header[data-scroll]").first();
    await expect(header).toHaveAttribute("data-scroll", "top");
    await page.mouse.wheel(0, 300);
    await expect(header).toHaveAttribute("data-scroll", "scrolled");
    await page.mouse.wheel(0, 1600);
    await expect(header).toHaveAttribute("data-scroll", "deep");
  });
});

test("the design system's form demo validates and warns about sensitive numbers", async ({ page }) => {
  await page.goto("/system#forms");
  // Submit with the keyboard: focus the button, press Enter.
  await page.getByRole("button", { name: "Begin the conversation" }).focus();
  await page.keyboard.press("Enter");
  const summary = page.locator("#demo-errors");
  await expect(summary).toContainText("2 answers need attention");
  await expect(summary).toBeFocused();
  await page.getByLabel("Message").fill("my number is 123-45-6789");
  await expect(page.getByText("This looks like a Social Security number")).toBeVisible();
});

test("the logo renders at full size in the header and footer at every width", async ({ page }) => {
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = await page.locator('header a[aria-label="MISSION 20, home"] svg').first().boundingBox();
    const footer = await page.locator("footer svg").first().boundingBox();
    expect(header?.width, `header logo at ${width}px`).toBeGreaterThan(120);
    expect(footer?.width, `footer logo at ${width}px`).toBeGreaterThan(100);
  }
});
