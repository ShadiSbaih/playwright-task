import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ENV } from '../utils/env';

/**
 * Page Object for AutomationExercise Home Page.
 */
export class HomePage extends BasePage {
  readonly logo: Locator;
  readonly loginNavButton: Locator;
  readonly productsNavButton: Locator;
  readonly cartNavButton: Locator;
  readonly loggedInUserText: Locator;
  readonly logoutButton: Locator;
  readonly deleteAccountButton: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.locator('.logo img');
    this.loginNavButton = page.locator('a[href="/login"]');
    this.productsNavButton = page.locator('a[href="/products"]');
    this.cartNavButton = page.locator('a[href="/view_cart"]');
    this.loggedInUserText = page.locator('a:has-text("Logged in as")');
    this.logoutButton = page.locator('a[href="/logout"]');
    this.deleteAccountButton = page.locator('a[href="/delete_account"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto(ENV.BASE_URL);
    await this.waitForPageLoad();
  }

  async verifyLoggedInAs(username: string): Promise<void> {
    await expect(this.loggedInUserText).toBeVisible();
    await expect(this.loggedInUserText).toContainText(username);
  }

  async clickLogin(): Promise<void> {
    await this.loginNavButton.click();
  }

  async clickProducts(): Promise<void> {
    await this.productsNavButton.click();
  }

  async clickCart(): Promise<void> {
    await this.cartNavButton.click();
  }
}
