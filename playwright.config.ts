import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3190";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3190",
    url: baseURL,
    timeout: 60_000,
    env: { DATABASE_URL: " " },
  },
});
