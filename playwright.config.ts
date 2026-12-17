import { defineConfig, devices } from "@playwright/test";

// Every test runs against the live site unless SITE_URL points somewhere else
// (for example a wrangler dev server: SITE_URL=http://localhost:8787 npm test).
const SITE_URL = process.env.SITE_URL || "https://fabspeak.com";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }], ["github"]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: SITE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
});
