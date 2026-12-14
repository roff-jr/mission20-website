import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { accountRoutes } from "../../src/config/routes";
import { requestCopy } from "../../src/copy/family";
import { portalCopy } from "../../src/copy/portal";

/**
 * The test build has no Supabase project, so the portal must say plainly that
 * it isn't connected and never pretend to work. Sign-in, intake and the staff
 * console against a real project are checked by hand (docs/family-portal.md);
 * who can see what is proved in the database (supabase/tests/family_access.sql).
 */
const paths = [
  ...Object.values(accountRoutes).map((r) => r.path),
  "/portal/cases/M20-ABCDEF",
  "/staff/cases/M20-ABCDEF",
  "/portal/confirm/not-a-real-token",
];

for (const path of paths) {
  test(`${path} is private, accessible and says the portal isn't connected`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") problems.push(m.text());
    });
    page.on("pageerror", (e) => problems.push(e.message));

    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    const headers = response!.headers();
    expect(headers["cache-control"]).toContain("no-store");
    expect(headers["x-robots-tag"]).toContain("noindex");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/MISSION 20/);
    const notice = page.getByRole("heading", { name: portalCopy.notConnected.heading });
    await expect(notice).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: portalCopy.notConnected.cta })).toHaveAttribute(
      "href",
      "/contact",
    );
    // Nothing that looks like a working form.
    await expect(page.getByRole("main").getByRole("textbox")).toHaveCount(0);

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("the sign-in link handler goes back to sign-in without a token", async ({ page }) => {
  await page.goto("/portal/auth/confirm?token_hash=nope&type=email");
  await expect(page).toHaveURL(/\/portal\/sign-in$/);
});

test("the request page leads to the portal, with the contact form as the other way in", async ({ page }) => {
  await page.goto("/family/request");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: requestCopy.questionCta })).toHaveAttribute(
    "href",
    accountRoutes.portalNew.path,
  );
  await expect(main.getByRole("link", { name: requestCopy.portalCta })).toHaveAttribute("href", "/contact");
});

test("a document link signed out goes to sign-in and is never cached or indexed", async ({ request }) => {
  const response = await request.get("/portal/documents/00000000-0000-4000-8000-000000000000", { maxRedirects: 0 });
  expect([302, 303, 307]).toContain(response.status());
  expect(response.headers()["location"]).toContain(accountRoutes.portalSignIn.path);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
});

test("the hourly file sweep refuses a caller without the schedule's secret", async ({ request }) => {
  const response = await request.post("/api/family-documents/sweep");
  expect(response.status()).toBe(401);
  expect(await response.text()).not.toContain("deleted");
  const wrong = await request.post("/api/family-documents/sweep", { headers: { authorization: "Bearer nope" } });
  expect(wrong.status()).toBe(401);
});

test("public pages can only connect to the site itself", async ({ request }) => {
  const csp = (await request.get("/")).headers()["content-security-policy"];
  expect(csp).toMatch(/(^|; )connect-src 'self'(;|$)/);
});

test("the portal stays out of the sitemap and robots", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/portal");
  expect(sitemap).not.toContain("/staff");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \//);
});

test("the privacy notice covers family requests", async ({ page }) => {
  await page.goto("/legal/privacy");
  const main = page.getByRole("main");
  await expect(main).toContainText("family assistance request lives in a private account");
  await expect(main).toContainText(
    "We keep a closed request for up to 3 days, and then delete it, apart from a short record of its dates that we keep for 30 days.",
  );
  await expect(main).toContainText("sent through Resend");
  await expect(main.getByRole("heading", { name: "Documents you add" })).toBeVisible();
  await expect(main).toContainText("We never keep the original or its file name.");
});
