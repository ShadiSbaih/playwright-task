import { test, expect } from '@playwright/test';
import * as path from 'path';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ENV } from '../utils/env';

const authFile = path.resolve(process.cwd(), 'playwright/.auth/user.json');

test.describe('TASK 1 & 2 — Authentication Optimization & Reusable State @advanced @auth', () => {

  // Isolated test running WITHOUT saved storage state
  test.use({ storageState: { cookies: [], origins: [] } });
  test('Isolated Login Test — Starts unauthenticated and performs manual UI login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);

    const homePage = new HomePage(page);
    await homePage.verifyLoggedInAs(ENV.TEST_USER_NAME);
  });

  test.describe('Authenticated Tests reusing storageState', () => {
    // Inject saved authentication state
    test.use({ storageState: authFile });

    test('Protected Page Verification — Opens protected page without manual UI login', async ({ page }) => {
      const homePage = new HomePage(page);
      await homePage.navigate();

      // Meaningful assertion: verify user is immediately recognized as authenticated
      await homePage.verifyLoggedInAs(ENV.TEST_USER_NAME);
      await expect(homePage.logoutButton).toBeVisible();
    });

    test('Role State Demonstration — Reuses user role authentication state', async ({ page }) => {
      await page.goto(`${ENV.BASE_URL}/view_cart`);
      const homePage = new HomePage(page);
      await expect(homePage.loggedInUserText).toBeVisible();
    });
  });
});
