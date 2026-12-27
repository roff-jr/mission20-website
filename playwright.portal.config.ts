import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

/**
 * The applicant portal against a real backend on this machine
 * (tests/stack/stack.mjs). `npm run test:portal` starts the backend, builds
 * the site with its settings and runs these.
 */
export default defineConfig({
  testDir: "tests/portal",
  forbidOnly: !!process.env.CI,
  workers: 4,
  fullyParallel: true,
  reporter: "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    actionTimeout: 10_000,
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: `node tests/stack/stack.mjs run npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
