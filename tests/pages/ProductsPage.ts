import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ENV } from '../utils/env';

/**
 * Page Object for Products catalog and search.
 */
export class ProductsPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productsHeader: Locator;
  readonly productList: Locator;
  readonly firstProductViewButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productsHeader = page.locator('h2.title');
    this.productList = page.locator('.single-products');
    this.firstProductViewButton = page.locator('a[href*="/product_details/"]').first();
  }

  async navigate(): Promise<void> {
    await this.page.goto(`${ENV.BASE_URL}/products`);
    await this.waitForPageLoad();
  }

  async searchProduct(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await this.waitForPageLoad();
  }

  async verifyProductsFound(): Promise<void> {
    const count = await this.productList.count();
    expect(count).toBeGreaterThan(0);
  }
}
