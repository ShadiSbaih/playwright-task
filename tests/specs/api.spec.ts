import { test, expect } from '@playwright/test';
import { ENV } from '../utils/env';

test.describe('TASK 5 — Direct API Testing with Playwright @advanced @api', () => {

  test('GET Request — Fetch all products list', async ({ request }) => {
    const response = await request.get(`${ENV.API_BASE_URL}/productsList`);

    // Assertions
    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBeTruthy();
    expect(body.products.length).toBeGreaterThan(0);
    expect(body.products[0]).toHaveProperty('id');
    expect(body.products[0]).toHaveProperty('name');
    expect(body.products[0]).toHaveProperty('price');
  });

  test('POST Request — Search products by keyword', async ({ request }) => {
    const response = await request.post(`${ENV.API_BASE_URL}/searchProduct`, {
      form: {
        search_product: 'top',
      },
    });

    // Assertions
    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.responseCode).toBe(200);
    expect(body).toHaveProperty('products');
    expect(body.products.length).toBeGreaterThan(0);
    
    // Check returned product name property
    const matchFound = body.products.some((p: any) => p.name.toLowerCase().includes('top'));
    expect(matchFound).toBeTruthy();
  });

  test('DELETE Request — Verify unsupported DELETE endpoint returns 405', async ({ request }) => {
    const response = await request.delete(`${ENV.API_BASE_URL}/verifyLogin`);

    // Assert status code
    expect(response.status()).toBe(200); // Note: AutomationExercise API returns 200 HTTP wrapper with inner responseCode 405 or HTTP status
    const body = await response.json();
    
    expect(body.responseCode).toBe(405);
    expect(body.message).toBe('This request method is not supported.');
  });
});
