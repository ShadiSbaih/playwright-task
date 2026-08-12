const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { readCsv } = require('../../utils/csv');
const {
  CART_URL,
  addItems,
  createUniqueAccount,
  fillLogin,
  proceedToCheckout,
  verifyCheckout,
  placeOrder
} = require('../../utils/automation-exercise');

const cartItems = readCsv(path.join(__dirname, '../../data/cart-items.csv')).slice(0, 2);

test.describe('AutomationExercise checkout for registered users', { tag: ['@smoke', '@checkout'] }, () => {
  test('passes the authentication gate and places a multi-item order', async ({ page }) => {
    await addItems(page, cartItems);
    await page.getByText('Proceed To Checkout', { exact: true }).click();
    await expect(page.getByRole('link', { name: 'Register / Login' })).toBeVisible();
    await page.getByRole('link', { name: 'Register / Login' }).click();
    await expect(page).toHaveURL(/login/);

    const account = await createUniqueAccount(page, test.info());
    await page.goto(CART_URL);
    await proceedToCheckout(page);
    await verifyCheckout(page, cartItems);

    await expect(page.locator('.address_firstname')).toContainText(account.firstName);
    await expect(page.locator('.address_lastname')).toContainText(account.lastName);
    await placeOrder(page);
    await expect(page.getByRole('link', { name: /download invoice/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Continue' })).toBeVisible();
    await page.getByRole('link', { name: 'Continue' }).click();
    await page.goto(CART_URL);
    await expect(page.getByText(/cart is empty/i)).toBeVisible();
  });

  test('allows checkout with an optional blank order comment', async ({ page }) => {
    await addItems(page, [cartItems[0]]);
    await page.getByText('Proceed To Checkout', { exact: true }).click();
    await expect(page.getByRole('link', { name: 'Register / Login' })).toBeVisible();
    await page.getByRole('link', { name: 'Register / Login' }).click();
    await expect(page).toHaveURL(/login/);
    const account = await createUniqueAccount(page, test.info());
    await page.goto(CART_URL);
    await proceedToCheckout(page);
    await verifyCheckout(page, [cartItems[0]]);
    await expect(page.locator('textarea[name="message"]')).toHaveValue('');
    await placeOrder(page, '');
    await expect(page.getByText('Order Placed!', { exact: false })).toBeVisible();
    expect(account.email).toContain('@example.com');
  });
});
