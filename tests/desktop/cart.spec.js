const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { readCsv } = require('../../utils/csv');
const {
  PRODUCTS_URL,
  CART_URL,
  addItems,
  addProductWithQuantity,
  cartRow,
  cartTotals,
  moneyToNumber
} = require('../../utils/automation-exercise');

const cartItems = readCsv(path.join(__dirname, '../../data/cart-items.csv'));

test.describe('AutomationExercise cart', { tag: ['@smoke', '@cart'] }, () => {
  test('adds one product and verifies its cart row', async ({ page }) => {
    await page.goto(PRODUCTS_URL);
    const card = page.locator('.product-image-wrapper').filter({ has: page.locator('a[href="/product_details/1"]') }).first();
    const expectedPrice = moneyToNumber(await card.locator('.productinfo h2').innerText());
    await card.locator('.add-to-cart').first().click();
    await expect(page.locator('.modal-content')).toContainText('Added!');
    await page.locator('.modal-content').getByRole('link', { name: /view cart/i }).click();

    const row = cartRow(page, 1);
    await expect(row).toContainText('Blue Top');
    await expect(row.locator('.cart_quantity button')).toHaveText('1');
    await expect(row.locator('.cart_price p')).toContainText(String(expectedPrice));
  });

  test('adds CSV products, verifies quantities and total math', async ({ page }) => {
    const prices = await addItems(page, cartItems);
    let expectedTotal = 0;

    for (const item of cartItems) {
      const row = cartRow(page, item.product_id);
      const quantity = Number(item.quantity);
      const unitPrice = prices[item.product_id];
      expectedTotal += unitPrice * quantity;
      await expect(row).toContainText(item.product_name);
      await expect(row.locator('.cart_quantity button')).toHaveText(String(quantity));
      await expect(row.locator('.cart_price p')).toContainText(String(unitPrice));
      await expect(row.locator('.cart_total_price')).toContainText(String(unitPrice * quantity));
    }

    const totals = await cartTotals(page);
    expect(totals.total).toBe(expectedTotal);
  });

  test('sets quantity on the product detail page before adding', async ({ page }) => {
    await page.goto(PRODUCTS_URL);
    const expectedPrice = await addProductWithQuantity(page, 1, 3);
    await page.goto(CART_URL);

    const row = cartRow(page, 1);
    await expect(row.locator('.cart_quantity button')).toHaveText('3');
    await expect(row.locator('.cart_total_price')).toContainText(String(expectedPrice * 3));
  });

  test('removes an item and recalculates the cart total', async ({ page }) => {
    const prices = await addItems(page, cartItems.slice(0, 2));
    const before = await cartTotals(page);
    await cartRow(page, 1).locator('.cart_quantity_delete').click();
    await expect(cartRow(page, 1)).toHaveCount(0);

    const after = await cartTotals(page);
    expect(after.total).toBe(prices[2] * Number(cartItems[1].quantity));
    expect(after.total).toBeLessThan(before.total);
  });
});
