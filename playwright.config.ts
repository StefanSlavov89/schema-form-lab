import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests/specs',
  fullyParallel: true,
  // Fail the CI build if someone accidentally leaves test.only in the code.
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'on-failure' }]],

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  // Playwright starts the Vite dev server before the tests and stops it afterwards.
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    // Locally, reuse a dev server you already have running; in CI always start a fresh one.
    reuseExistingServer: !isCI,
  },
});
