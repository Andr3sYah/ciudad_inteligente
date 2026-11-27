import { defineConfig, devices } from "@playwright/test";

const externalUrl = process.env.SMOKE_BASE_URL?.trim();
const baseURL = externalUrl || "http://127.0.0.1:3190";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: externalUrl ? "**/release-smoke.spec.ts" : undefined,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: externalUrl ? undefined : {
    command: "npm run start -- --hostname 127.0.0.1 --port 3190",
    url: baseURL,
    timeout: 60_000,
    env: { DATABASE_URL: " " },
  },
});
