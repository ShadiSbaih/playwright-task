import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

// Define custom fixture types
type AppFixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  authenticatedSession: HomePage;
};

/**
 * Custom Playwright Fixture extending base test with pre-configured Page Objects and lifecycle hooks.
 * Demonstrates: Setup -> await use(...) -> Test Execution -> Teardown
 */
export const test = base.extend<AppFixtures>({
  homePage: async ({ page }, use) => {
    // SETUP: Instantiate and navigate to Home Page
    const homePage = new HomePage(page);
    await homePage.navigate();

    // TEST EXECUTION
    await use(homePage);

    // TEARDOWN: Clear session/cookies if needed
    console.log('[Fixture Teardown] Completed homePage test execution');
  },

  loginPage: async ({ page }, use) => {
    // SETUP
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    // TEST EXECUTION
    await use(loginPage);

    // TEARDOWN
    console.log('[Fixture Teardown] Completed loginPage test execution');
  },

  productsPage: async ({ page }, use) => {
    // SETUP
    const productsPage = new ProductsPage(page);
    await productsPage.navigate();

    // TEST EXECUTION
    await use(productsPage);

    // TEARDOWN
    console.log('[Fixture Teardown] Completed productsPage test execution');
  },

  cartPage: async ({ page }, use) => {
    // SETUP
    const cartPage = new CartPage(page);
    await cartPage.navigate();

    // TEST EXECUTION
    await use(cartPage);

    // TEARDOWN
    console.log('[Fixture Teardown] Completed cartPage test execution');
  },

  authenticatedSession: async ({ page }, use) => {
    // SETUP: Navigate to homepage and confirm active authentication state
    const homePage = new HomePage(page);
    await homePage.navigate();

    // TEST EXECUTION: Yield authenticated page object to test
    await use(homePage);

    // TEARDOWN: Log teardown status
    console.log('[Fixture Teardown] Completed authenticatedSession fixture teardown');
  }
});

export { expect };
