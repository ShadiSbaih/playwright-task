const { test, expect } = require('@playwright/test');

test('@mobile mobile navigation works', async ({ page }) => {
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: Arial; }
          nav { display: none; }
          nav.open { display: block; }
        </style>
      </head>
      <body>
        <button id="menu">Menu</button>
        <nav id="navigation">
          <a href="#products">Products</a>
          <a href="#cart">Cart</a>
        </nav>
        <script>
          document.getElementById('menu').addEventListener('click', () => {
            document.getElementById('navigation').classList.toggle('open');
          });
        </script>
      </body>
    </html>
  `);

  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('link', { name: 'Products' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart' })).toBeVisible();
});
