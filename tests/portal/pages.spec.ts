import AxeBuilder from "@axe-core/playwright";
import { devices, expect, test, type Page } from "@playwright/test";
import { administrator, fillApplication, person, submitApplication, someAddress } from "./helpers";

/**
 * Every portal page, on a desktop and a phone: no browser errors, nothing
 * wider than the screen, and no accessibility failures. Set SHOTS to a folder
 * to keep a picture of each.
 */
const shots = process.env.SHOTS;

for (const [device, options] of [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["phone", { ...devices["Pixel 7"] }],
] as const) {
  test(`every page works on a ${device}`, async ({ browser }) => {
    test.setTimeout(150_000);
    const problems: string[] = [];
    const watch = (page: Page) => {
      page.on("pageerror", (e) => problems.push(`${page.url()}: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && problems.push(`${page.url()}: ${m.text()}`));
    };

    const { page: applicant } = await person(browser, "Jordan Avery", options);
    const { page: admin } = await administrator(browser, "Casey Morgan", "admin", options);
    watch(applicant);
    watch(admin);
    await fillApplication(applicant, { who: /Father or mother/, relationship: "Father", member: "Thomas Avery" });
    const reference = await submitApplication(applicant);
    await admin.goto(`/admin/messages/${reference}`);
    await admin.getByLabel("Send as").selectOption("information-request");
    await admin
      .getByLabel("Message to the applicant")
      .fill("Thanks, we've read this. Do you know the date your father first joined, even roughly?");
    await admin.getByRole("button", { name: "Send", exact: true }).click();
    await expect(admin.getByRole("log").getByText("even roughly?")).toBeVisible();

    async function check(page: Page, path: string, name: string) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForLoadState("networkidle");
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(wide, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      for (const v of violations) problems.push(`${path}: ${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`);
      if (shots) await page.screenshot({ path: `${shots}/${device}-${name}.png`, fullPage: true });
    }

    const account = await applicant.goto("/portal/settings").then(() => applicant.getByText(/^M20-A\d+$/).innerText());
    const visitor = await (await browser.newContext({ ...options, extraHTTPHeaders: someAddress() })).newPage();
    watch(visitor);
    await Promise.all([
      (async () => {
        for (const [path, name] of [
          ["/portal", "dashboard"],
          ["/portal/apply", "apply"],
          ["/portal/applications", "applications"],
          ["/portal/cases", "case-center"],
          [`/portal/cases/${reference}`, "case"],
          ["/portal/messages", "messages"],
          [`/portal/messages/${reference}`, "conversation"],
          ["/portal/messages/sent", "sent"],
          ["/portal/documents", "documents"],
          ["/portal/notifications", "notifications"],
          ["/portal/settings", "settings"],
        ])
          await check(applicant, path, name);
      })(),
      (async () => {
        for (const [path, name] of [
          ["/admin", "admin-overview"],
          ["/admin/cases", "admin-cases"],
          [`/admin/cases/${reference}`, "admin-case"],
          ["/admin/messages", "admin-messages"],
          [`/admin/messages/${reference}`, "admin-conversation"],
          ["/admin/follow-ups", "admin-follow-ups"],
          ["/admin/applicants", "admin-applicants"],
          [`/admin/applicants/${account}`, "admin-applicant"],
          ["/admin/notifications", "admin-notifications"],
          ["/admin/audit", "admin-audit"],
          ["/admin/settings", "admin-settings"],
        ])
          await check(admin, path, name);
      })(),
      (async () => {
        for (const [path, name] of [
          ["/portal/sign-in", "sign-in"],
          ["/portal/register", "register"],
          ["/portal/forgot-password", "forgot-password"],
          ["/portal/reset-password?token=0123456789abcdef0123456789abcdef", "reset-password"],
          ["/portal/confirm-email?token=0123456789abcdef0123456789abcdef", "confirm-email"],
          [`/portal/authorize/${"0".repeat(64)}`, "authorize-unknown"],
        ])
          await check(visitor, path, name);
      })(),
    ]);
    expect(problems).toEqual([]);
  });
}
