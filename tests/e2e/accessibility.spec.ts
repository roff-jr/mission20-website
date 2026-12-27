import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Accessibility beyond the page-load scan in smoke.spec.ts: the states a
 * visitor reaches by interacting, keyboard focus, and reduced motion.
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function axe(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test("the open menu passes WCAG 2.1 AA", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu sheet is the phone and tablet navigation");
  await page.goto("/");
  await page.getByRole("button", { name: /menu/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await axe(page)).toEqual([]);
});

test("every keyboard stop on the homepage shows where focus is", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard navigation is checked on desktop");
  await page.goto("/");
  const unmarked: string[] = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const visible = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
      return {
        visible,
        name: `${el.tagName.toLowerCase()} ${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 40)}`,
      };
    });
    if (info && !info.visible) unmarked.push(info.name);
  }
  expect(unmarked).toEqual([]);
});

test("reduced motion turns every opening into an instant change", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  const durations = await page.evaluate(() =>
    [...document.querySelectorAll(".opening")].map((el) => getComputedStyle(el).transitionDuration),
  );
  expect(durations.length).toBeGreaterThan(0);
  for (const d of durations) expect(d.split(",").every((x) => parseFloat(x) <= 0.001)).toBe(true);
  await context.close();
});
