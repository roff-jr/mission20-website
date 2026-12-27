import { expect, test } from "@playwright/test";

test.describe("contact", () => {
  test("offers email, asks for nothing sensitive and has no form", async ({ page }) => {
    await page.goto("/contact");
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /Email o20mission@outlook\.com/ })).toHaveAttribute(
      "href",
      /^mailto:o20mission@outlook\.com\?subject=/,
    );
    await expect(main).toContainText("Do not send Social Security numbers");
    await expect(main).toContainText("not an official military application");
    await expect(main.locator("input, textarea, select")).toHaveCount(0);
  });
});
