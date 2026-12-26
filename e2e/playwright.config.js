import { defineConfig } from "@playwright/test";

/**
 * Needs a built frontend and a migrated, seeded database whose name contains "test".
 *   DATABASE_URL=postgresql://…/m3ak_test npm run test:e2e
 * E2E_CHANNEL=msedge or chrome uses an installed browser instead of Playwright's own.
 */
const PORT = 3100;

export default defineConfig({
  testDir: ".",
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: [["list"]],
  outputDir: "../test-results",
  use: { baseURL: `http://localhost:${PORT}`, channel: process.env.E2E_CHANNEL, trace: "retain-on-failure", reducedMotion: "reduce" },
  webServer: {
    command: "node src/server.js",
    cwd: "../backend",
    url: `http://localhost:${PORT}/api/v1/health`,
    // All tests share one address: the limits for a single visitor would block the second run. They have their own tests in backend/tests.
    env: { NODE_ENV: "test", PORT: String(PORT), APP_ORIGIN: `http://localhost:${PORT}`, DATABASE_URL: process.env.DATABASE_URL ?? "", RATE_LIMIT_API: "50000", RATE_LIMIT_REGISTER: "1000", RATE_LIMIT_CONTACT: "1000", ...(process.env.SITE_DIR && { SITE_DIR: process.env.SITE_DIR }) },
  },
});
