const { test, expect } = require('@playwright/test');
const {
  CART_URL,
  PRODUCTS_URL,
  addItems,
  createUniqueAccount,
  proceedToCheckout,
  verifyCheckout,
  placeOrder
} = require('../../utils/automation-exercise');

test.describe('AutomationExercise checkout edge cases', { tag: ['@smoke', '@checkout'] }, () => {
  test('shows an appropriate state when checkout starts with an empty cart', async ({ page }) => {
    await page.goto(CART_URL);
    await expect(page.getByText(/cart is empty/i)).toBeVisible();
    await expect(page.getByText('Proceed To Checkout', { exact: true })).toHaveCount(0);
  });

  test('places an order for a quantity-controlled product after account creation', async ({ page }) => {
    const item = { product_id: '3', product_name: 'Sleeveless Dress', quantity: '3' };
    await addItems(page, [item]);
    await page.getByText('Proceed To Checkout', { exact: true }).click();
    await expect(page.getByRole('link', { name: 'Register / Login' })).toBeVisible();
    await page.getByRole('link', { name: 'Register / Login' }).click();
    await expect(page).toHaveURL(/login/);
    await createUniqueAccount(page, test.info());
    await page.goto(CART_URL);
    await proceedToCheckout(page);
    await verifyCheckout(page, [item]);
    await placeOrder(page, 'Quantity edge-case smoke order');
    await expect(page.getByText('Order Placed!', { exact: false })).toBeVisible();
    await expect(page.getByRole('link', { name: /download invoice/i })).toBeVisible();
  });

  test('rejects payment submission when required card fields are missing', async ({ page }) => {
    const item = { product_id: '1', product_name: 'Blue Top', quantity: '1' };
    await addItems(page, [item]);
    await page.getByText('Proceed To Checkout', { exact: true }).click();
    await expect(page.getByRole('link', { name: 'Register / Login' })).toBeVisible();
    await page.getByRole('link', { name: 'Register / Login' }).click();
    await expect(page).toHaveURL(/login/);
    await createUniqueAccount(page, test.info());
    await page.goto(CART_URL);
    await proceedToCheckout(page);
    await verifyCheckout(page, [item]);
    await page.locator('textarea[name="message"]').fill('Missing card fields');
    await page.getByRole('link', { name: /place order/i }).click();
    await page.locator('[data-qa="pay-button"]').click();
    await expect(page.getByText('Order Placed!', { exact: false })).toHaveCount(0);
    await expect(page).toHaveURL(/payment/);
    await expect(page.locator('[data-qa="name-on-card"]')).toBeVisible();
  });
});
