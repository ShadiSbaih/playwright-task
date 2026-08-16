import { test, expect } from '@playwright/test';
import { parseCsv } from '../utils/csv-parser';
import { ProductsPage } from '../pages/ProductsPage';

interface SearchRecord {
  searchTerm: string;
  expectedKeyword: string;
}

// Load CSV records dynamically at setup
const csvRecords = parseCsv<SearchRecord>('tests/data/test-data.csv');

test.describe('TASK 10 — Data-Driven Testing with CSV @advanced', () => {

  // Verify CSV parser loaded valid records
  test('Verify CSV data records loaded properly', async () => {
    expect(csvRecords.length).toBeGreaterThan(0);
    expect(csvRecords[0]).toHaveProperty('searchTerm');
  });

  // Execute test flow dynamically for each CSV record
  for (const record of csvRecords) {
    test(`Data-Driven Search for CSV record: "${record.searchTerm}"`, async ({ page }) => {
      const productsPage = new ProductsPage(page);
      await productsPage.navigate();
      await productsPage.searchProduct(record.searchTerm);

      // Verify search results contain expected items
      await productsPage.verifyProductsFound();
    });
  }
});
