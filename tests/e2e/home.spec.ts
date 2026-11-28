import { expect, test } from "@playwright/test";

test.describe("homepage journey", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the hero states the mission and offers one primary action", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your next mission starts before you retire.");
    const hero = page.locator("#service");
    await expect(hero.getByRole("link", { name: "Start your mission" })).toHaveAttribute("href", "/calculator");
    await expect(hero.getByRole("link", { name: "Explore retirement planning" })).toHaveAttribute(
      "href",
      "/retirement-planning",
    );
    const panel = hero.getByRole("region", { name: "Retirement mission" });
    await expect(panel).toContainText("Status: preparation");
    await expect(panel.locator("dt")).toHaveText(["Benefits", "Financial plan", "Investments", "Retirement", "Legacy"]);
    await expect(hero).toContainText("Not affiliated with any government agency");
  });

  test("the briefing's six stages work with the keyboard", async ({ page }) => {
    const tabs = page.getByRole("tablist", { name: "Stages of retirement" }).getByRole("tab");
    await expect(tabs).toHaveCount(6);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");

    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#briefing").getByRole("tabpanel")).toContainText(
      "Twenty years is a milestone, not a guarantee.",
    );

    await page.keyboard.press("End");
    await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#briefing").getByRole("tabpanel")).toContainText("Plan beyond yourself.");

    await page.keyboard.press("Home");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  });

  test("vault drawers open and say they are pending review", async ({ page }) => {
    const vault = page.locator("#understand");
    const income = vault.getByRole("button", { name: /Retirement income/ });
    const healthcare = vault.getByRole("button", { name: /Healthcare/ });
    await expect(income).toHaveAttribute("aria-expanded", "true");
    await expect(healthcare).toHaveAttribute("aria-expanded", "false");
    await healthcare.click();
    await expect(healthcare).toHaveAttribute("aria-expanded", "true");
    await expect(vault.getByText("Coverage can change when you retire")).toBeVisible();
    await expect(vault.getByText("Pending benefits review").first()).toBeVisible();
  });

  test("the console's first question validates, stays on the device and continues", async ({ page }) => {
    const plan = page.locator("#plan");
    const age = plan.getByLabel("How old are you today?");
    await plan.getByRole("button", { name: "Continue" }).click();
    await expect(plan.getByText("Enter your age as a whole number between 17 and 75.")).toBeVisible();
    await expect(age).toHaveAttribute("aria-invalid", "true");

    await age.fill("16");
    await plan.getByRole("button", { name: "Continue" }).click();
    await expect(plan.getByText("Enter your age as a whole number between 17 and 75.")).toBeVisible();

    await age.fill("42");
    await plan.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/\/calculator$/);
    const stored = await page.evaluate(() => sessionStorage.getItem("m20.console.v1"));
    expect(JSON.parse(stored ?? "{}")).toMatchObject({ answers: { age: 42 } });

    // Coming back shows the answer already given, from this tab's storage only.
    await page.goBack();
    await expect(page.locator("#plan").getByLabel("How old are you today?")).toHaveValue("42");
  });

  test("the investment stages switch with their definitions", async ({ page }) => {
    const invest = page.locator("#invest");
    await invest.getByRole("tab", { name: /Preserve/ }).click();
    await expect(invest.getByRole("tabpanel")).toContainText(
      "Managing risk, taxes, fees and long-term purchasing power.",
    );
    await expect(invest).toContainText("Conceptual illustration. Not a projection or a recommendation.");
  });

  test("the journey ends with the debrief and both calls to action", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Retirement isn't the end of your mission." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "It's the beginning of your next one." })).toBeAttached();
    const debrief = page.locator("#debrief");
    await expect(debrief.getByRole("link", { name: "Start your retirement journey" })).toHaveAttribute(
      "href",
      "/calculator",
    );
    await expect(debrief.getByRole("link", { name: "Speak with a retirement specialist" })).toHaveAttribute(
      "href",
      "/contact",
    );
    await expect(debrief).toContainText("We don't provide individualized investment, tax or legal advice.");
  });
});

test("the phase rail follows the section in view on large screens", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/");
  const rail = page.getByRole("navigation", { name: "Journey" });
  await expect(rail).toBeVisible();
  await page.locator("#invest").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const el = document.getElementById("invest")!;
    window.scrollTo(0, el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2);
  });
  await expect(rail.getByRole("link", { name: /Invest/ })).toHaveAttribute("aria-current", "step");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the threshold is fully open once reached, with no transition", async ({ page }) => {
    await page.goto("/");
    const opening = page.locator("#retire .opening");
    await opening.scrollIntoViewIfNeeded();
    await expect(opening).toHaveAttribute("data-state", "open");
    const transition = await opening.evaluate((el) => getComputedStyle(el).transitionProperty);
    expect(transition).toBe("none");
  });
});
