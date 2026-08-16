import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';

/**
 * Advanced Playwright Test Configuration
 * 
 * Supports:
 * - Automated auth setup projects
 * - Parallel execution & worker management
 * - Multi-browser matrix execution
 * - Artifact reporting (screenshots, trace, html)
 */
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://automationexercise.com',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    // Setup Project: Authenticates user once and saves storageState
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    // Desktop Chromium testing using auth state by default
    {
      name: 'chromium',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: path.resolve(__dirname, 'playwright/.auth/user.json'),
      },
    },
    // Desktop Firefox project
    {
      name: 'firefox',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Firefox'],
        storageState: path.resolve(__dirname, 'playwright/.auth/user.json'),
      },
    },
  ],
});
