const { test, expect } = require('@playwright/test');

test('@smoke homepage basic UI test', async ({ page }) => {
  await page.setContent(`
    <!DOCTYPE html>
    <html><body>
      <h1>Advanced Playwright Store</h1>
      <button>Shop Now</button>
    </body></html>
  `);

  await expect(page.getByRole('heading', { name: 'Advanced Playwright Store' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Shop Now' })).toBeVisible();
});

// Run manually by removing test.skip to capture failure artifacts as evidence.
test.skip('@smoke intentional failure for evidence', async ({ page }) => {
  await page.setContent('<h1>Playwright Advanced</h1><button>Login</button>');
  await expect(page.getByText('This text does not exist')).toBeVisible();
});
