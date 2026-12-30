import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.mjs",
  forbidOnly: !!process.env.CI,
  use: { ...devices["Pixel 7"], baseURL: "http://localhost:8000", locale: "ar" },
  webServer: { command: "python3 -m http.server 8000", url: "http://localhost:8000", reuseExistingServer: !process.env.CI, stderr: "ignore" },
});
