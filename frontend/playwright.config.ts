import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://127.0.0.1:3000/app" },
  webServer: [
    { command: "npm run start", port: 3000, reuseExistingServer: true, timeout: 120000 },
  ],
});