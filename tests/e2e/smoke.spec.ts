import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { legalDocs, routes } from "../../src/config/routes";

const paths = [...Object.values(routes).map((r) => r.path), ...legalDocs.map((d) => `/legal/${d.slug}`)];

for (const path of paths) {
  test(`${path} renders, is accessible and well-formed`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") problems.push(m.text());
    });
    page.on("pageerror", (e) => problems.push(e.message));

    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");

    await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/MISSION 20/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${path === "/" ? "/?" : path}$`),
    );

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);

    expect(problems).toEqual([]);
  });
}

test("the skip link is the first thing keyboard users reach", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toHaveText("Skip to content");
  await expect(focused).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("the old planning pages are gone", async ({ page }) => {
  for (const path of [
    "/calculator",
    "/calculator/report",
    "/benefits",
    "/benefits/healthcare",
    "/resources",
    "/resources/retirement-basics",
    "/resources/glossary",
    "/retirement-planning",
    "/investment-planning",
    "/methodology",
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
  await expect(page.locator("h1")).toHaveText("We couldn't find that page.");
});

test("search engines are kept out before launch", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \//);
  const home = await (await request.get("/")).text();
  expect(home).toMatch(/<meta name="robots" content="noindex, nofollow"/);
});

test("the sitemap lists the public pages and none of the old planning pages", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/about", "/contact", "/legal/privacy"]) expect(xml).toContain(`${path}</loc>`);
  for (const path of ["/benefits", "/resources", "/calculator"]) expect(xml).not.toContain(path);
});

test("the not-found page points only to pages that exist here", async ({ page }) => {
  await page.goto("/no-such-page");
  const hrefs = await page
    .getByRole("main")
    .getByRole("link")
    .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual(["/", "/about", "/contact", "/portal"]);
});

test("placeholders are visible, never silently filled", async ({ page }) => {
  // The phone and email sit in the menu sheet, which is the navigation below 1200px.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("dialog", { name: "Menu" }).locator('[data-placeholder="PHONE"]')).toBeVisible();
});
