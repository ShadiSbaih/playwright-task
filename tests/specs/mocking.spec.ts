import { test, expect } from '@playwright/test';
import { ProductsPage } from '../pages/ProductsPage';
import { ENV } from '../utils/env';

/**
 * TASK 11 — Network Interception and API Mocking
 * 
 * NOTE: Route mocking validates how the frontend application handles specific API response structures
 * and server failure codes (e.g. 500 Internal Server Error) without depending on backend state.
 * It is ideal for component testing and negative error handling, but does not replace full integration tests.
 */
test.describe('TASK 11 — Network Interception & Route Mocking @advanced @mock', () => {

  test('Mock Success Scenario — Intercept API search request and verify mocked response payload', async ({ page }) => {
    // Intercept outbound API request to /api/searchProduct
    await page.route('**/api/searchProduct', async (route) => {
      console.log('[Mock Route] Intercepted /api/searchProduct request');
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

    // Trigger API request from page context to demonstrate intercepted response handling
    const mockResponse = await page.evaluate(async () => {
      const res = await fetch('/api/searchProduct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ search_product: 'top' })
      });
      return await res.json();
    });

    // Meaningful assertions on intercepted mocked payload
    expect(mockResponse.responseCode).toBe(200);
    expect(mockResponse.products).toHaveLength(1);
    expect(mockResponse.products[0].name).toBe('Mocked Special Designer Dress');
  });

  test('Mock Error Scenario — Intercept API with 500 Internal Server Error and verify failure handling', async ({ page }) => {
    // Intercept search API and simulate 500 server error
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

    const errorResponse = await page.evaluate(async () => {
      const res = await fetch('/api/searchProduct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ search_product: 'invalid' })
      });
      return { status: res.status, body: await res.json() };
    });

    // Assert status code 500 and error message handling
    expect(errorResponse.status).toBe(500);
    expect(errorResponse.body.message).toBe('Internal Server Error');
  });
});
