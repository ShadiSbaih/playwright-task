import { test as setup } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { LoginPage } from '../pages/LoginPage';
import { ENV } from '../utils/env';

/**
 * Multiple Authentication Roles Setup Demonstration.
 * 
 * LIMITATION DOCUMENTATION:
 * The target website (AutomationExercise.com) is an e-commerce practice application designed
 * for end customers. It does NOT have separate backend role-based portals (e.g. Admin Dashboard vs User Portal).
 * 
 * Below structure demonstrates how role-based authentication storage states are created and isolated in Playwright
 * for environments supporting multi-role access control (e.g. admin.json vs user.json).
 */

const userAuthFile = path.resolve(process.cwd(), 'playwright/.auth/user.json');
const adminAuthFile = path.resolve(process.cwd(), 'playwright/.auth/admin.json');

setup('Create standard user storage state', async ({ page }) => {
  const authDir = path.dirname(userAuthFile);
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);

  await page.context().storageState({ path: userAuthFile });
});

setup('Create simulated admin user storage state', async ({ page }) => {
  const authDir = path.dirname(adminAuthFile);
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

  // In systems supporting admin roles, admin credentials would be passed here:
  const adminEmail = process.env.ADMIN_EMAIL || ENV.TEST_USER_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD || ENV.TEST_USER_PASSWORD;

  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(adminEmail, adminPassword);

  await page.context().storageState({ path: adminAuthFile });
});
