const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: process.env.CI ? 2 : 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: 'https://automationexercise.com',
    screenshot: { mode: 'only-on-failure', fullPage: true },
    video: 'retain-on-failure',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      testMatch: '**/desktop/**/*.spec.js',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      testMatch: '**/desktop/**/*.spec.js',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'webkit',
      testMatch: '**/desktop/**/*.spec.js',
      use: { ...devices['Desktop Safari'] }
    },
    {
      name: 'android',
      testMatch: '**/mobile/**/*.spec.js',
      use: { ...devices['Pixel 5'] }
    },
    {
      name: 'iphone',
      testMatch: '**/mobile/**/*.spec.js',
      use: { ...devices['iPhone 12'] }
    }
  ]
});
