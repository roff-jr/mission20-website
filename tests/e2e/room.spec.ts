import { expect, test } from "@playwright/test";

/**
 * The room's tiers. Headless Chromium renders WebGL in software
 * (SwiftShader), so by default it gets the still tier, which is exactly what
 * a software renderer should get. ?tier= forces a tier for these tests.
 */
const threeLoaded = (page: import("@playwright/test").Page) =>
  page.evaluate(() => typeof (window as Window & { __THREE__?: string }).__THREE__ === "string");

test.describe("the room", () => {
  test("a software renderer gets the still, and three.js is never downloaded", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "the hero room shows from the lg breakpoint");
    await page.goto("/");
    const stage = page.locator("#service [data-room-tier]");
    await expect(stage).toHaveAttribute("data-room-tier", "still");
    const poster = stage.locator("img");
    await expect(poster).toHaveJSProperty("complete", true);
    expect(await poster.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/\/room\/hero-before-\d+\.avif$/);
    await page.waitForTimeout(1500);
    await expect(page.locator("canvas")).toHaveCount(0);
    expect(await threeLoaded(page)).toBe(false);
  });

  test("reduced motion gets the still", async ({ browser }, info) => {
    test.skip(info.project.name !== "desktop", "the hero room shows from the lg breakpoint");
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#service [data-room-tier]")).toHaveAttribute("data-room-tier", "still");
    await context.close();
  });

  test("the live scene fades in over the poster once it has drawn a frame", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "the hero room shows from the lg breakpoint");
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto("/?tier=full");
    const stage = page.locator("#service [data-room-tier]");
    await expect(stage).toHaveAttribute("data-room-tier", "full");
    await expect(page.locator("#service [data-room-live]")).toBeAttached({ timeout: 90_000 });
    await expect(stage.locator("canvas")).toHaveCount(1);
    // The poster stays underneath, so a lost context simply reveals it.
    await expect(stage.locator("img")).toHaveCount(1);
    expect(await threeLoaded(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test("the threshold is art-directed: a closer crop on phones", async ({ page }, info) => {
    await page.goto("/");
    const img = page.locator("#retire img");
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty("complete", true);
    const src = await img.evaluate((el: HTMLImageElement) => el.currentSrc);
    expect(src).toMatch(info.project.name === "mobile" ? /threshold-tall/ : /threshold-wide/);
  });

  test("the stills renderer is available outside production", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one project is enough");
    test.setTimeout(120_000);
    await page.goto("/render/room?shot=hero&light=1.5&w=640&h=360");
    await expect(page.locator("html")).toHaveAttribute("data-room", "ready", { timeout: 90_000 });
    await expect(page.locator("[data-room-render] canvas")).toHaveCount(1);
  });
});

test.describe("the scroll system", () => {
  test("first light arrives as the threshold reaches the middle of the screen", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "the live scene runs from the lg breakpoint");
    test.setTimeout(120_000);
    await page.goto("/?tier=full");
    const stage = page.locator("#retire [data-room-tier]");
    // Live before it is seen (loaded a screen early), still closed.
    await page
      .locator("#retire")
      .evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 1.2));
    await expect(stage).toHaveAttribute("data-room-light", "1.00", { timeout: 90_000 });
    await stage.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect.poll(async () => Number(await stage.getAttribute("data-room-light"))).toBeGreaterThan(1.9);
  });
});
