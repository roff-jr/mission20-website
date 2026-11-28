import { expect, test } from "@playwright/test";

test.describe("contact", () => {
  test("validates, refuses sensitive numbers, and never pretends a message was sent", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByText(/Never send your Social Security number/)).toBeVisible();

    await page.getByRole("button", { name: "Send message" }).click();
    const summary = page.locator("#error-summary");
    await expect(summary).toBeFocused();
    await expect(summary).toContainText("Enter your name.");
    await expect(summary).toContainText("Choose the option that fits best.");

    await page.getByLabel("Your name").fill("Alex Rivera");
    await page.getByLabel("Email address").fill("alex@example.com");
    await page.getByText("Active duty").click();
    await page.getByLabel("What would you like to plan?").fill("My SSN is 123-45-6789, can you check my benefits?");
    await expect(page.getByText(/looks like a Social Security number/)).toBeVisible();
    await page.getByRole("checkbox").check();
    await page.waitForTimeout(3200);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("#error-summary")).toContainText("Please remove the number");
    // Everything typed is still there after the server's answer.
    await expect(page.getByLabel("Your name")).toHaveValue("Alex Rivera");
    await expect(page.getByRole("checkbox")).toBeChecked();

    await page.getByLabel("What would you like to plan?").fill("I'd like to understand my options before I retire.");
    await page.getByRole("button", { name: "Send message" }).click();
    // No contact service in this environment: it says so, and nothing is stored.
    await expect(page.locator("main").getByRole("alert")).toContainText("isn't connected");
  });
});
