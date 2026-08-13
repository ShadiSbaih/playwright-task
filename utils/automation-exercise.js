const { expect } = require('@playwright/test');

const BASE_URL = 'https://automationexercise.com';
const PRODUCTS_URL = `${BASE_URL}/products`;
const CART_URL = `${BASE_URL}/view_cart`;
const LOGIN_URL = `${BASE_URL}/login`;

function productCard(page, productId) {
  return page.locator('.product-image-wrapper').filter({
    has: page.locator(`a[href="/product_details/${productId}"]`)
  }).first();
}

function cartRow(page, productId) {
  return page.locator(`#product-${productId}`);
}

function moneyToNumber(value) {
  const match = String(value).match(/\d[\d,]*(?:\.\d+)?/);
  const number = match ? Number(match[0].replace(/,/g, '')) : Number.NaN;
  if (Number.isNaN(number)) throw new Error(`Could not parse price from: ${value}`);
  return number;
}

async function dismissModal(page) {
  const modal = page.locator('.modal-content');
  await expect(modal).toContainText('Added!', { timeout: 10_000 });
  const continueShopping = modal.getByRole('button', { name: /continue shopping/i });
  if (await continueShopping.isVisible().catch(() => false)) {
    await continueShopping.click();
  }
}

async function addProductFromListing(page, productId) {
  const card = productCard(page, productId);
  await expect(card).toBeVisible();
  const price = moneyToNumber(await card.locator('.productinfo h2').innerText());
  await Promise.all([
    page.waitForResponse(response => response.url().includes(`/add_to_cart/${productId}`) && response.ok()),
    card.locator('.add-to-cart').first().click()
  ]);
  await dismissModal(page);
  return price;
}

async function addProductWithQuantity(page, productId, quantity) {
  await page.goto(`${BASE_URL}/product_details/${productId}`);
  const price = moneyToNumber(await page.locator('.product-information span span').innerText());
  const quantityInput = page.locator('#quantity');
  await quantityInput.fill(String(quantity));
  await Promise.all([
    page.waitForResponse(response => response.url().includes(`/add_to_cart/${productId}`) && response.ok()),
    page.locator('button.cart').click()
  ]);
  await dismissModal(page);
  return price;
}

async function addItems(page, items, { fromDetail = false } = {}) {
  await page.goto(PRODUCTS_URL);
  const prices = {};

  for (const item of items) {
    if (fromDetail || Number(item.quantity) > 1) {
      prices[item.product_id] = await addProductWithQuantity(page, item.product_id, Number(item.quantity));
      await page.goto(PRODUCTS_URL);
    } else {
      prices[item.product_id] = await addProductFromListing(page, item.product_id);
    }
  }

  await page.goto(CART_URL);
  return prices;
}

async function cartTotals(page) {
  const rows = page.locator('tbody tr[id^="product-"]');
  const count = await rows.count();
  const items = [];

  for (let index = 0; index < count; index += 1) {
    const row = rows.nth(index);
    const quantity = Number((await row.locator('.cart_quantity button').innerText()).trim());
    const unitPrice = moneyToNumber(await row.locator('.cart_price p').innerText());
    const lineTotal = moneyToNumber(await row.locator('.cart_total_price').innerText());
    items.push({ quantity, unitPrice, lineTotal });
  }

  return { items, total: items.reduce((sum, item) => sum + item.lineTotal, 0) };
}

function accountFromEnvironment() {
  return {
    name: process.env.AE_TEST_NAME || 'Playwright Smoke User',
    email: process.env.AE_TEST_EMAIL || 'playwright.smoke.user@example.com',
    password: process.env.AE_TEST_PASSWORD || 'Playwright123!',
    firstName: 'Playwright',
    lastName: 'Smoke User',
    address: '1 Test Street',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    zipcode: 'M5V 1A1',
    mobile: '1234567890'
  };
}

async function fillLogin(page, account) {
  await page.locator('[data-qa="login-email"]').fill(account.email);
  await page.locator('[data-qa="login-password"]').fill(account.password);
  await page.locator('[data-qa="login-button"]').click();
}

async function login(page, account) {
  await page.goto(LOGIN_URL);
  await fillLogin(page, account);
  const loggedInAs = page.getByText(/logged in as/i);
  const loginError = page.getByText('Your email or password is incorrect!', { exact: true });
  await expect(loggedInAs.or(loginError)).toBeVisible();
  if (await loginError.isVisible()) {
    throw new Error('Login failed: AutomationExercise rejected the configured AE_TEST_EMAIL or AE_TEST_PASSWORD.');
  }
}

async function registerAccount(page, account) {
  await page.goto(LOGIN_URL);
  await page.locator('[data-qa="signup-name"]').fill(account.name);
  await page.locator('[data-qa="signup-email"]').fill(account.email);
  await page.locator('[data-qa="signup-button"]').click();
  await expect(page.locator('[data-qa="password"]')).toBeVisible();
  await page.locator('#id_gender1').check();
  await page.locator('[data-qa="password"]').fill(account.password);
  await page.locator('[data-qa="days"]').selectOption('10');
  await page.locator('[data-qa="months"]').selectOption('5');
  await page.locator('[data-qa="years"]').selectOption('1990');
  await page.locator('[data-qa="first_name"]').fill(account.firstName);
  await page.locator('[data-qa="last_name"]').fill(account.lastName);
  await page.locator('[data-qa="address"]').fill(account.address);
  await page.locator('[data-qa="country"]').selectOption({ label: account.country });
  await page.locator('[data-qa="state"]').fill(account.state);
  await page.locator('[data-qa="city"]').fill(account.city);
  await page.locator('[data-qa="zipcode"]').fill(account.zipcode);
  await page.locator('[data-qa="mobile_number"]').fill(account.mobile);
  await page.locator('[data-qa="create-account"]').click();
  await expect(page.getByText(/account created!/i)).toBeVisible();
  await page.getByRole('link', { name: 'Continue' }).click();
  await expect(page.getByText(new RegExp(`Logged in as\\s+${account.name}`, 'i'))).toBeVisible();
}

async function createUniqueAccount(page, testInfo) {
  const suffix = `${Date.now()}-${testInfo.workerIndex}`;
  const account = {
    ...accountFromEnvironment(),
    name: `Smoke User ${suffix}`,
    email: `playwright.smoke.${suffix}@example.com`
  };
  await registerAccount(page, account);
  return account;
}

async function proceedToCheckout(page) {
  await page.getByText('Proceed To Checkout', { exact: true }).click();
  await expect(page).toHaveURL(/checkout/);
}

async function clearCart(page) {
  await page.goto(CART_URL);
  const rows = page.locator('tbody tr[id^="product-"]');
  while (await rows.count()) {
    const row = rows.first();
    const productId = (await row.getAttribute('id')).replace('product-', '');
    const deleteResponse = page.waitForResponse(response =>
      response.url().includes(`/delete_cart/${productId}`)
    );
    await row.locator('.cart_quantity_delete').click();
    const response = await deleteResponse;
    if (!response.ok()) {
      throw new Error(`Could not clear product ${productId} from the account cart (HTTP ${response.status()}).`);
    }
    await page.reload();
    await expect(page.locator(`#product-${productId}`)).toHaveCount(0);
  }
}

async function verifyCheckout(page, expectedItems) {
  for (const item of expectedItems) {
    const row = cartRow(page, item.product_id);
    await expect(row).toContainText(item.product_name);
    await expect(row.locator('.cart_quantity button')).toHaveText(String(item.quantity));
  }
  await expect(page.locator('textarea[name="message"]')).toBeVisible();
}

async function placeOrder(page, comment = 'Smoke test order') {
  await page.locator('textarea[name="message"]').fill(comment);
  await page.getByRole('link', { name: /place order/i }).click();
  await page.locator('[data-qa="name-on-card"]').fill('Playwright Smoke User');
  await page.locator('[data-qa="card-number"]').fill('4111111111111111');
  await page.locator('[data-qa="cvc"]').fill('123');
  await page.locator('[data-qa="expiry-month"]').fill('12');
  await page.locator('[data-qa="expiry-year"]').fill('2030');
  await page.locator('[data-qa="pay-button"]').click();
  await expect(page.getByText('Order Placed!', { exact: false })).toBeVisible();
}

module.exports = {
  BASE_URL, PRODUCTS_URL, CART_URL, LOGIN_URL, productCard, cartRow,
  moneyToNumber, addProductFromListing, addProductWithQuantity, addItems,
  cartTotals, accountFromEnvironment, fillLogin, login, registerAccount,
  createUniqueAccount, proceedToCheckout, clearCart, verifyCheckout, placeOrder
};
