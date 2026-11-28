import { expect, test, type Page } from "@playwright/test";

async function answer(page: Page, label: string | RegExp, value: string) {
  await page.getByLabel(label).fill(value);
}

test.describe("planning console", () => {
  test("seven questions, the protection check, the plan and the report", async ({ page }) => {
    await page.goto("/calculator");
    const next = page.getByRole("button", { name: "Continue" });

    // Question 1, with validation.
    const question = page.locator("main form h2");
    await expect(question).toHaveText("How old are you today?");
    await answer(page, "Age", "12");
    await next.click();
    await expect(page.getByText("Enter your age as a whole number between 17 and 75.")).toBeVisible();
    await expect(page.getByLabel("Age")).toBeFocused();
    await answer(page, "Age", "38");
    await next.click();

    await expect(question).toHaveText("How many years of service do you have so far?");
    await expect(question).toBeFocused();
    await answer(page, "Years of service", "16");
    await next.click();
    await answer(page, "Planned retirement age", "60");
    await next.click();
    await answer(page, "Retirement savings", "120,000");
    await next.click();
    await answer(page, "Monthly spending in retirement", "5200");
    await next.click();
    await answer(page, /Military retired pay/, "2850");
    await answer(page, /Other income/, "1200");
    await next.click();
    await answer(page, "Monthly retirement contributions", "800");
    await page.getByRole("button", { name: "See my plan" }).click();

    // Protection check.
    await expect(page.getByRole("heading", { name: "Protection check" })).toBeFocused();
    await answer(page, /emergency savings/, "3");
    await page.getByText("Yes", { exact: true }).first().click();
    await page.getByRole("button", { name: "Add to my estimate" }).click();

    // The plan.
    await expect(page.getByRole("heading", { name: "Your plan, in today's dollars." })).toBeVisible();
    await expect(page.getByText("about $1,150 a month to come from savings")).toBeVisible();
    await expect(page.locator("caption", { hasText: "Retirement readiness by factor" })).toBeAttached();
    await expect(
      page.getByText(/does not constitute individualized financial, tax or legal advice/).first(),
    ).toBeVisible();

    // Nothing leaves the tab: no URL parameters, answers only in sessionStorage.
    expect(new URL(page.url()).search).toBe("");
    const stored = JSON.parse((await page.evaluate(() => sessionStorage.getItem("m20.console.v1"))) ?? "{}");
    expect(stored.answers).toMatchObject({ age: 38, savings: 120000, monthlyRetiredPay: 2850 });

    // Assumptions change the plan.
    await page.getByLabel("Base case").fill("5");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText(/Base case \(5%\)/).first()).toBeAttached();

    // The report.
    await page.getByRole("link", { name: "Generate my retirement report" }).click();
    await expect(page).toHaveURL(/\/calculator\/report$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your retirement report");
    await expect(page.getByText("$120,000")).toBeVisible();
    await page.getByRole("button", { name: "Clear my numbers" }).click();
    await expect(page.getByText(/There's nothing to report yet/)).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("m20.console.v1"))).toBeNull();
  });

  test("the methodology shows its rules and its review status", async ({ page }) => {
    await page.goto("/methodology");
    await expect(page.getByRole("heading", { name: "Calculations" })).toBeVisible();
    await expect(page.getByText(/Retired pay is never calculated/)).toBeVisible();
    await expect(page.getByText("Pending review").first()).toBeVisible();
  });
});
