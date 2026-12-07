import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, devices } from "@playwright/test";

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(configDirectory, "..");
const databasePath = path.join(configDirectory, ".tmp", "e2e.sqlite3");
const backendUrl = "http://127.0.0.1:8001";
const frontendUrl = "http://127.0.0.1:4173";

const environment = Object.fromEntries(
  Object.entries(process.env).filter((entry): entry is [string, string] => entry[1] !== undefined),
);

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],
  use: {
    baseURL: frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "uv run uvicorn app.main:app --host 127.0.0.1 --port 8001",
      cwd: path.join(repoRoot, "backend"),
      env: {
        ...environment,
        DATABASE_URL: `sqlite:///${databasePath}`,
      },
      url: `${backendUrl}/api/v1/album`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "npm run preview -- --host 127.0.0.1 --port 4173",
      cwd: path.join(repoRoot, "frontend"),
      env: {
        ...environment,
        VITE_API_PROXY_TARGET: backendUrl,
      },
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
