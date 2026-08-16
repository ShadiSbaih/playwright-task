import { test, expect } from '@playwright/test';
import testData from '../data/test-data.json';
import { ProductsPage } from '../pages/ProductsPage';

test.describe('TASK 9 — JSON Test Data Driven Specs @advanced', () => {

  test('Validate environment metadata from JSON data file', async () => {
    expect(testData.environments.local.baseUrl).toBe('https://automationexercise.com');
    expect(testData.expectedTitle).toBe('Automation Exercise');
    expect(testData.supportEmail).toContain('@automationexercise.com');
  });

  // Loop over search categories defined in JSON
  for (const item of testData.searchCategories) {
    test(`Search catalog for JSON keyword "${item.keyword}"`, async ({ page }) => {
      const productsPage = new ProductsPage(page);
      await productsPage.navigate();
      await productsPage.searchProduct(item.keyword);
      await productsPage.verifyProductsFound();
    });
  }
});
