import { test, expect } from '@playwright/test';
import { ApiClient } from '../api/api-client';
import { ENV } from '../utils/env';

test.describe('TASK 6 — Reusable API Request Utility @advanced @api', () => {

  test('Operation 1: Fetch product catalog via ApiClient', async ({ request }) => {
    const apiClient = new ApiClient(request);
    const result = await apiClient.getProductsList();

    expect(result.status).toBe(200);
    expect(result.ok).toBeTruthy();
    expect(result.data.responseCode).toBe(200);
    expect(Array.isArray(result.data.products)).toBeTruthy();
  });

  test('Operation 2: Search products via ApiClient', async ({ request }) => {
    const apiClient = new ApiClient(request);
    const result = await apiClient.searchProduct('dress');

    expect(result.status).toBe(200);
    expect(result.ok).toBeTruthy();
    expect(result.data.products.length).toBeGreaterThan(0);
  });

  test('Operation 3: Verify credentials via ApiClient', async ({ request }) => {
    const apiClient = new ApiClient(request);
    const result = await apiClient.verifyLogin(ENV.TEST_USER_EMAIL, ENV.TEST_USER_PASSWORD);

    expect(result.status).toBe(200);
    expect(result.data.responseCode).toBe(200);
    expect(result.data.message).toBe('User exists!');
  });
});
