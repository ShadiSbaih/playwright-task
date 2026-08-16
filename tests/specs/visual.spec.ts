import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ProductsPage } from '../pages/ProductsPage';

/**
 * TASK 12 — Visual Regression Testing
 * 
 * Demonstrates the distinction between:
 * 1. Strict Visual Comparison (exact pixel match on stable components)
 * 2. Layout-Oriented Comparison (flexible tolerance/thresholds for dynamic page sections)
 */
test.describe('TASK 12 — Visual Regression Testing @visual', () => {

  test('Strict Visual Comparison — Stable Header Brand Logo', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.navigate();

    // Strict pixel assertion on isolated logo component
    await expect(homePage.logo).toHaveScreenshot('header-logo-strict.png', {
      threshold: 0.1, // Strict color/pixel threshold
      maxDiffPixelRatio: 0.01,
    });
  });

  test('Layout-Oriented Visual Comparison — Products Section Layout', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigate();

    const categorySidebar = page.locator('.left-sidebar');

    // Layout-focused comparison with higher maxDiffPixelRatio tolerance
    await expect(categorySidebar).toHaveScreenshot('category-sidebar-layout.png', {
      threshold: 0.3, // Higher tolerance for font rendering across platforms
      maxDiffPixelRatio: 0.05,
    });
  });
});
