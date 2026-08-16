import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { ENV } from '../utils/env';

test.describe('TASK 7 — API-Assisted E2E Test @advanced', () => {
  // Start with fresh unauthenticated context so UI login form is visible
  test.use({ storageState: { cookies: [], origins: [] } });

  const timestamp = Date.now();
  const tempUser = {
    name: `API E2ETester ${timestamp}`,
    email: `e2e_user_${timestamp}@example.com`,
    password: 'Password123!',
  };

  test.beforeEach(async ({ request }) => {
    // API STATE PREPARATION: Instant account creation via API
    console.log(`[API Setup] Creating test account via API: ${tempUser.email}`);
    const response = await request.post(`${ENV.API_BASE_URL}/createAccount`, {
      form: {
        name: tempUser.name,
        email: tempUser.email,
        password: tempUser.password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '08',
        birth_year: '1995',
        firstname: 'API',
        lastname: 'Assisted',
        company: 'QA Lab',
        address1: '456 Test Street',
        address2: 'Suite 200',
        country: 'United States',
        zipcode: '10001',
        state: 'New York',
        city: 'New York',
        mobile_number: '5551234567',
      },
    });

    const body = await response.json();
    expect(body.responseCode).toBe(201);
  });

  test('UI Execution — Login and verify state prepared by API', async ({ page }) => {
    // UI EXECUTION: Perform test actions directly without wasting time registering via UI form
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(tempUser.email, tempUser.password);

    const homePage = new HomePage(page);
    await homePage.verifyLoggedInAs(tempUser.name);
  });

  test.afterEach(async ({ request }) => {
    // API TEARDOWN: Clean up created test data via API
    console.log(`[API Teardown] Cleaning up test account via API: ${tempUser.email}`);
    const response = await request.delete(`${ENV.API_BASE_URL}/deleteAccount`, {
      form: {
        email: tempUser.email,
        password: tempUser.password,
      },
    });

    const body = await response.json();
    expect(body.responseCode).toBe(200);
  });
});
