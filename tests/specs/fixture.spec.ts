import { test, expect } from '../fixtures/app.fixture';
import * as path from 'path';

const authFile = path.resolve(process.cwd(), 'playwright/.auth/user.json');

test.describe('TASK 4 — Custom Playwright Fixture @advanced', () => {

  test('Execute test using homePage custom fixture', async ({ homePage }) => {
    // homePage fixture pre-navigated to home page
    const title = await homePage.getTitle();
    expect(title).toContain('Automation Exercise');
    await expect(homePage.logo).toBeVisible();
  });

  test('Execute test using productsPage custom fixture', async ({ productsPage }) => {
    // productsPage fixture pre-navigated to /products
    await productsPage.searchProduct('dress');
    await productsPage.verifyProductsFound();
  });

  test.describe('Authenticated Fixture Tests', () => {
    test.use({ storageState: authFile });

    test('Execute test using authenticatedSession custom fixture', async ({ authenticatedSession }) => {
      // authenticatedSession fixture verifies active user session
      await expect(authenticatedSession.loggedInUserText).toBeVisible();
    });
  });
});
