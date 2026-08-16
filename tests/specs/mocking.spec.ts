import { test, expect } from '@playwright/test';
import { ProductsPage } from '../pages/ProductsPage';
import { ENV } from '../utils/env';

/**
 * TASK 11 — Network Interception and API Mocking
 * 
 * NOTE: Mocking network requests validates frontend component reactions and error handling
 * against controlled mock payloads without depending on real backend state.
 * It complements but does NOT replace end-to-end integration tests.
 */
test.describe('TASK 11 — Network Interception & Route Mocking @advanced @mock', () => {

  test('Mock Success Scenario — Intercept search API and return controlled mocked products', async ({ page }) => {
    // Intercept POST requests to searchProduct API
    await page.route('**/api/searchProduct', async (route) => {
      console.log('[Mock Route] Intercepted searchProduct API request');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          responseCode: 200,
          products: [
            {
              id: 999,
              name: 'Mocked Special Designer Dress',
              price: 'Rs. 5000',
              brand: 'MockBrand',
              category: { usertype: { usertype: 'Women' }, category: 'Dress' }
            }
          ]
        }),
      });
    });

    const productsPage = new ProductsPage(page);
    await productsPage.navigate();
    await productsPage.searchProduct('top');

    // Verify UI displays mocked data
    await expect(page.locator('.features_items')).toContainText('Mocked Special Designer Dress');
  });

  test('Mock Error Scenario — Intercept API with 500 Internal Server Error', async ({ page }) => {
    // Intercept search API with 500 status code failure
    await page.route('**/api/searchProduct', async (route) => {
      console.log('[Mock Route] Fulfilling 500 Internal Server Error mock');
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          responseCode: 500,
          message: 'Internal Server Error'
        }),
      });
    });

    const productsPage = new ProductsPage(page);
    await productsPage.navigate();
    await productsPage.searchProduct('anything');

    // Verify page handled response without browser crashing
    await expect(page).toHaveURL(/products/);
  });
});
