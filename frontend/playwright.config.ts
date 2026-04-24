import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  expect: { timeout: 5000 },
  workers: 1,
  use: {
    headless: true,
    baseURL: 'http://localhost:4173',
    viewport: { width: 1280, height: 800 },
    // prefer an installed Chrome/Edge to avoid downloading browsers in CI-constrained envs
    channel: 'chrome',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: 'npm run dev -- --port 4173',
    port: 4173,
    reuseExistingServer: false,
    env: {
      ...process.env,
      VITE_USE_MOCK: 'true',
      VITE_MOCK_AUTO_LOGIN: 'false',
    },
  }
});
