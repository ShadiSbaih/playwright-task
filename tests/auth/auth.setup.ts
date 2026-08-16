import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { ENV } from '../utils/env';

const authFile = path.resolve(process.cwd(), 'playwright/.auth/user.json');

setup('Authenticate UI user and save storageState', async ({ page }) => {
  // Ensure target directory exists
  const authDir = path.dirname(authFile);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);

  const homePage = new HomePage(page);
  await homePage.verifyLoggedInAs(ENV.TEST_USER_NAME);

  // Save authenticated state to disk for reuse by dependent test specs
  await page.context().storageState({ path: authFile });
  console.log(`[Auth Setup] Authentication state successfully saved to ${authFile}`);
});
