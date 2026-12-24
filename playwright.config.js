"use strict";

const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  outputDir: "test-results/browser",
  timeout: 30000,
  expect: { timeout: 5000 },
  use: {
    baseURL: "http://127.0.0.1:8879/",
    viewport: { width: 1280, height: 800 },
    trace: "retain-on-failure"
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } }
  ],
  webServer: [
    {
      command: "python3 -m http.server 8879 --bind 127.0.0.1",
      url: "http://127.0.0.1:8879/",
      reuseExistingServer: false,
      timeout: 15000
    },
    {
      command: "python3 -m http.server 8880 --bind 127.0.0.1 --directory dist-desktop",
      url: "http://127.0.0.1:8880/",
      reuseExistingServer: false,
      timeout: 15000
    },
    {
      command: "python3 tests/browser/start_sidecar.py",
      url: "http://127.0.0.1:8877/",
      reuseExistingServer: false,
      timeout: 15000
    }
  ]
});
