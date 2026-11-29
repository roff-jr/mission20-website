import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

/**
 * Chromium runs everywhere. Firefox and WebKit (Safari's engine, on an iPhone
 * profile) run in CI, where the browsers are installed: E2E_ALL_BROWSERS=1.
 */
const otherBrowsers = process.env.E2E_ALL_BROWSERS
  ? [
      { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } } },
      { name: "webkit-iphone", use: { ...devices["iPhone 15"] } },
    ]
  : [];

/**
 * Smoke tests against the production build (`npm run build` first).
 * Traces are off by default; run a failing test again with --trace on.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    ...otherBrowsers,
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
