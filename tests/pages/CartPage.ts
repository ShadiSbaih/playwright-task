import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ENV } from '../utils/env';

/**
 * Page Object for Shopping Cart Page.
 */
export class CartPage extends BasePage {
  readonly cartTable: Locator;
  readonly checkoutButton: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.cartTable = page.locator('#cart_info_table');
    this.checkoutButton = page.locator('.btn.check_out, a:has-text("Proceed To Checkout")');
    this.emptyCartMessage = page.locator('#empty_cart');
  }

  async navigate(): Promise<void> {
    await this.page.goto(`${ENV.BASE_URL}/view_cart`);
    await this.waitForPageLoad();
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/view_cart/);
  }
}
