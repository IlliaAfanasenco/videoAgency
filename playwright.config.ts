import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests run against a production build (`npm run build` first).
 *  - BASE_URL    test an already running server instead of starting one. Whether that one can send mail is
 *                unknown, so tests that reach the real contact endpoint are skipped (see tests/fixtures.ts)
 *  - PORT        port for the server started here (default 3210)
 */
const port = Number(process.env.PORT || 3210);
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: ["e2e/**/*.spec.ts", "visual/**/*.spec.ts"],
  outputDir: "./.artifacts/test-results",
  reporter: [
    ["list"],
    ["html", { outputFolder: ".artifacts/report", open: "never" }],
  ],
  forbidOnly: Boolean(process.env.CI),
  // Pages carry several large films: more workers only makes timing-sensitive checks flaky.
  workers: 2,
  timeout: 60_000,
  // Reference images are captured explicitly (`npm run test:visual:baseline`), never as a side effect.
  updateSnapshots: "none",
  snapshotPathTemplate:
    "{testDir}/../.artifacts/visual-baseline/{projectName}/{arg}{ext}",
  use: {
    baseURL,
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { browserName: "chromium", viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: {
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    // Other engines: behaviour only. The reference screenshots belong to Chromium (desktop, mobile).
    // `npx playwright install firefox webkit` once; WebKit on Linux is not Safari on an iPhone.
    ...[
      {
        name: "firefox",
        use: {
          browserName: "firefox" as const,
          viewport: { width: 1440, height: 900 },
        },
      },
      {
        name: "webkit",
        use: {
          browserName: "webkit" as const,
          viewport: { width: 1440, height: 900 },
        },
      },
      {
        name: "webkit-mobile",
        use: { ...devices["iPhone 14"], browserName: "webkit" as const },
      },
    ].map((project) => ({ ...project, testMatch: "e2e/**/*.spec.ts" })),
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run start -- -H 127.0.0.1 -p ${port}`,
        url: `${baseURL}/de`,
        reuseExistingServer: false,
        env: {
          NEXT_TELEMETRY_DISABLED: "1",
          // Blank on purpose: real mail settings from a local .env file must never reach a test server.
          RESEND_API_KEY: "",
          CONTACT_TO_EMAIL: "",
          CONTACT_FROM_EMAIL: "",
        },
      },
});
