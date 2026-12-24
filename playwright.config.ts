import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:4187/aegiskey/",
    headless: true,
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
  },
  webServer: [
    {
      command: "node tests/serve-build.mjs",
      url: "http://127.0.0.1:4187/aegiskey/",
      reuseExistingServer: false,
    },
    {
      command: "vite --host 127.0.0.1 --port 4188 --strictPort",
      url: "http://127.0.0.1:4188/",
      reuseExistingServer: false,
    },
  ],
});
