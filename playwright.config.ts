import { defineConfig, devices } from "@playwright/test";

/**
 * E2E runs against a production build (`next build` + `next start`), per the
 * Next.js testing guide, so timings and hydration match what a real visitor
 * sees. All three engines (Chromium, Firefox, WebKit) are configured, but
 * this sandbox has no `sudo` to install Firefox/WebKit's system dependencies
 * (see ADR 0007) — those two projects only run in CI (`ubuntu-latest`, root
 * available). Locally, run `npx playwright test --project=chromium` or rely
 * on `npm run test:e2e` failing fast on the missing browsers so it's obvious
 * why.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
