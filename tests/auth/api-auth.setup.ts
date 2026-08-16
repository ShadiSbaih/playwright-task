import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { ENV } from '../utils/env';

const apiAuthFile = path.resolve(process.cwd(), 'playwright/.auth/api-user.json');

/**
 * Alternative Authentication Setup using direct API requests.
 * 
 * WHY API AUTHENTICATION IS FASTER & MORE RELIABLE:
 * 1. Bypasses UI DOM rendering, CSS/JS asset downloads, and animation delays.
 * 2. Directly authenticates with backend service endpoints in milliseconds.
 * 3. Eliminates UI flaky element waits and navigation timeouts.
 */
setup('Authenticate user via API and save storageState', async ({ request, page }) => {
  const authDir = path.dirname(apiAuthFile);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  // Execute API verify login request
  const response = await request.post(`${ENV.API_BASE_URL}/verifyLogin`, {
    form: {
      email: ENV.TEST_USER_EMAIL,
      password: ENV.TEST_USER_PASSWORD,
    },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.responseCode).toBe(200);

  // Navigate to site to set session storage/cookies directly
  await page.goto(ENV.BASE_URL);
  await page.context().storageState({ path: apiAuthFile });
  console.log(`[API Auth Setup] API authentication state saved to ${apiAuthFile}`);
});
