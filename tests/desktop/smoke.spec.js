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

test('@smoke manual screenshots during navigation and element screenshot', async ({ page }, testInfo) => {
  await page.setContent(`
    <!DOCTYPE html>
    <html><body>
      <main id="homepage">
        <h1>Advanced Playwright Store</h1>
        <button id="search">Search Products</button>
      </main>
      <section id="search-results" hidden>
        <h2>Search Results</h2>
        <button id="open-product">Open Playwright Laptop</button>
      </section>
      <article id="product-page" hidden>
        <h2>Playwright Laptop</h2>
        <div id="product-card">$999 - In stock</div>
      </article>
      <script>
        document.getElementById('search').addEventListener('click', () => {
          document.getElementById('homepage').hidden = true;
          document.getElementById('search-results').hidden = false;
        });
        document.getElementById('open-product').addEventListener('click', () => {
          document.getElementById('search-results').hidden = true;
          document.getElementById('product-page').hidden = false;
        });
      </script>
    </body></html>
  `);

  await page.screenshot({ path: testInfo.outputPath('homepage.png'), fullPage: true });
  await page.getByRole('button', { name: 'Search Products' }).click();
  await expect(page.getByRole('heading', { name: 'Search Results' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('search-results.png'), fullPage: true });
  await page.getByRole('button', { name: 'Open Playwright Laptop' }).click();
  await expect(page.getByRole('heading', { name: 'Playwright Laptop' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('product-page.png'), fullPage: true });
  await page.locator('#product-card').screenshot({ path: testInfo.outputPath('product-card.png') });
});

// Run manually by removing test.skip to capture failure artifacts as evidence.
test.skip('@smoke intentional failure for evidence', async ({ page }) => {
  await page.setContent('<h1>Playwright Advanced</h1><button>Login</button>');
  await expect(page.getByText('This text does not exist')).toBeVisible();
});
