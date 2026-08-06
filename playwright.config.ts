import { defineConfig, devices } from "@playwright/test";

/**
 * E2E runs against a production build (`next build` + `next start`), per the
 * Next.js testing guide, so timings and hydration match what a real visitor
 * sees. Only Chromium is configured: this sandbox has no `sudo` to install
 * Playwright's Firefox/WebKit system dependencies (see ADR 0007).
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
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
