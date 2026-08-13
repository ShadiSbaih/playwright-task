const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { readCsv, updateCsvStatus } = require('../../utils/csv');
const {
  CART_URL,
  addItems,
  clearCart,
  login,
  proceedToCheckout,
  verifyCheckout,
  placeOrder
} = require('../../utils/automation-exercise');

const scenariosPath = path.join(__dirname, '../../data/order-scenarios.csv');
const scenarios = readCsv(scenariosPath);
const loginDataPath = path.join(__dirname, '../../data/login-credentials.csv');
const loginData = readCsv(loginDataPath);
const validLogin = loginData.find(record => record.test_case === 'valid_login');
const products = Object.fromEntries(
  readCsv(path.join(__dirname, '../../data/cart-items.csv'))
    .map(item => [item.product_id, item.product_name])
);

function itemsFromScenario(scenario) {
  return scenario.items.split('|').map(entry => {
    const [product_id, quantity] = entry.split(':');
    return { product_id, quantity, product_name: products[product_id] || `Product ${product_id}` };
  });
}

test.describe('Login to place order from CSV', { tag: ['@e2e', '@checkout'] }, () => {
  test.afterEach(async ({}, testInfo) => {
    const scenario = scenarios.find(item => testInfo.title.startsWith(item.test_case));
    if (!scenario) return;
    const status = testInfo.status === 'passed'
      ? 'PASS'
      : testInfo.status === 'skipped' ? 'SKIPPED' : 'FAIL';
    updateCsvStatus(scenariosPath, scenario.test_case, status);
  });

  for (const scenario of scenarios) {
    test(`${scenario.test_case} [CSV row ${scenario.rowNumber}]`, async ({ page }) => {
      const email = validLogin?.email.replace('${AE_TEST_EMAIL}', process.env.AE_TEST_EMAIL || '');
      const password = validLogin?.password.replace('${AE_TEST_PASSWORD}', process.env.AE_TEST_PASSWORD || '');
      if (!email || !password) {
        test.skip(true, 'Set AE_TEST_EMAIL and AE_TEST_PASSWORD for login-to-order scenarios.');
      }

      const items = itemsFromScenario(scenario);
      await login(page, { email, password });
      await clearCart(page);
      await addItems(page, items);

      const rows = page.locator('tbody tr[id^="product-"]');
      await expect(rows).toHaveCount(items.length);
      const expectedQuantity = items.reduce((sum, item) => sum + Number(item.quantity), 0);
      let actualQuantity = 0;

      for (const item of items) {
        const row = page.locator(`#product-${item.product_id}`);
        await expect(row).toHaveCount(1);
        const quantity = Number((await row.locator('.cart_quantity button').innerText()).trim());
        expect(quantity).toBe(Number(item.quantity));
        actualQuantity += quantity;
      }
      expect(actualQuantity).toBe(Number(scenario.expected_item_quantity));

      await proceedToCheckout(page);
      await verifyCheckout(page, items);
      await placeOrder(page, `CSV scenario: ${scenario.test_case}`);
      await expect(page.getByText('Order Placed!', { exact: false })).toBeVisible();
    });
  }
});
