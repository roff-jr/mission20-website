import { expect, test } from "@playwright/test";
import { photos } from "../../src/config/photos";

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

const headerPhotos = [
  ["/family", "family-hub"],
  ["/family/emergency-leave", "emergency-leave"],
  ["/family/early-retirement", "early-retirement"],
  ["/family/separation-and-transition", "transition"],
] as const;

for (const [path, id] of headerPhotos) {
  test(`${path} shows its photo with a description, loaded straight away`, async ({ page }) => {
    await page.goto(path);
    const img = page.getByRole("main").getByRole("img", { name: photos[id].alt });
    await expect(img).toBeVisible();
    await expect(img).toHaveAttribute("loading", "eager");
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });
}

const pagesWithUrgentPanel = [
  ["/family", "family-hub"],
  ["/family/emergency-leave", "emergency-leave"],
  ["/family/request", "request"],
] as const;

for (const [path, id] of pagesWithUrgentPanel) {
  test(`urgent information stays above the photo on ${path}`, async ({ page }) => {
    await page.goto(path);
    const panel = page.getByRole("complementary", { name: /seriously ill, dying or has died/ });
    const img = page.getByRole("img", { name: photos[id].alt });
    const panelFirst = await panel.evaluate(
      (p, i) => !!(p.compareDocumentPosition(i as Node) & Node.DOCUMENT_POSITION_FOLLOWING),
      await img.elementHandle(),
    );
    expect(panelFirst).toBe(true);
  });
}

const laterPhotos = [
  ["/", "family-home"],
  ["/family/request", "request"],
] as const;

for (const [path, id] of laterPhotos) {
  test(`the photo further down ${path} waits until it's scrolled to`, async ({ page }) => {
    await page.goto(path);
    const img = page.getByRole("main").getByRole("img", { name: photos[id].alt });
    await expect(img).toHaveAttribute("loading", "lazy");
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });
}

test("the family hub's photo doesn't shift the page as it loads", async ({ page }) => {
  await page.goto("/family", { waitUntil: "load" });
  const cls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            const shift = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
            if (!shift.hadRecentInput) total += shift.value;
          }),
        ).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 1000);
      }),
  );
  expect(cls).toBeLessThan(0.02);
});
