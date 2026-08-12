const { test, expect } = require('@playwright/test');

const productsUrl = 'https://api.test/products';

test('@mock @smoke mock products API and display products', async ({ page }) => {
  await page.route(productsUrl, async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify([
        { id: 1, name: 'Playwright Laptop', price: 999 },
        { id: 2, name: 'QA Keyboard', price: 99 }
      ])
    });
  });

  await page.setContent(`
    <!DOCTYPE html>
    <html><body>
      <h1>Products</h1>
      <div id="products">Loading...</div>
      <script>
        fetch('${productsUrl}')
          .then(response => response.json())
          .then(products => {
            document.getElementById('products').innerHTML = products
              .map(product => '<div class="product"><h2>' + product.name + '</h2><p>$' + product.price + '</p></div>')
              .join('');
          });
      </script>
    </body></html>
  `);

  await expect(page.getByText('Playwright Laptop')).toBeVisible();
  await expect(page.getByText('QA Keyboard')).toBeVisible();
  await expect(page.getByText('$999')).toBeVisible();
});

test('@mock API failure shows error message', async ({ page }) => {
  await page.route(productsUrl, async route => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ message: 'Internal Server Error' })
    });
  });

  await page.setContent(`
    <!DOCTYPE html>
    <html><body>
      <h1>Products</h1>
      <div id="status">Loading...</div>
      <script>
        fetch('${productsUrl}')
          .then(response => {
            if (!response.ok) throw new Error('API failed');
            return response.json();
          })
          .then(() => { document.getElementById('status').textContent = 'Products loaded'; })
          .catch(() => { document.getElementById('status').textContent = 'Something went wrong'; });
      </script>
    </body></html>
  `);

  await expect(page.getByText('Something went wrong')).toBeVisible();
});

test('@smoke intercept and log network request', async ({ page }) => {
  const requests = [];
  const responses = [];

  page.on('request', request => {
    requests.push({ method: request.method(), url: request.url() });
    console.log(`>> ${request.method()} ${request.url()}`);
  });

  page.on('response', response => {
    responses.push({ status: response.status(), url: response.url() });
    console.log(`<< ${response.status()} ${response.url()}`);
  });

  await page.route('https://api.test/users', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify([{ id: 1, name: 'Shadi' }])
    });
  });

  await page.setContent(`
    <button id="loadUsers">Load Users</button>
    <div id="result"></div>
    <script>
      document.getElementById('loadUsers').addEventListener('click', async () => {
        const response = await fetch('https://api.test/users');
        const users = await response.json();
        document.getElementById('result').textContent = users[0].name;
      });
    </script>
  `);

  await page.getByRole('button', { name: 'Load Users' }).click();
  await expect(page.getByText('Shadi')).toBeVisible();

  const apiRequest = requests.find(request => request.url.includes('/users'));
  expect(apiRequest).toBeTruthy();
  expect(apiRequest.method).toBe('GET');

  const apiResponse = responses.find(response => response.url.includes('/users'));
  expect(apiResponse).toEqual({ status: 200, url: 'https://api.test/users' });
});

test('@mock login using fake authentication response', async ({ page }) => {
  await page.route('https://api.test/login', async route => {
    expect(route.request().method()).toBe('POST');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ token: 'fake-access-token', user: { id: 1, name: 'QA User' } })
    });
  });

  await page.setContent(`
    <input id="email" />
    <input id="password" type="password" />
    <button id="login">Login</button>
    <h2 id="welcome"></h2>
    <script>
      document.getElementById('login').addEventListener('click', async () => {
        const response = await fetch('https://api.test/login', { method: 'POST' });
        const data = await response.json();
        document.getElementById('welcome').textContent = 'Welcome ' + data.user.name;
      });
    </script>
  `);

  await page.locator('#email').fill('qa@test.com');
  await page.locator('#password').fill('123456');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByText('Welcome QA User')).toBeVisible();
});

test('@mock block image requests', async ({ page }) => {
  let blockedImages = 0;
  await page.route('**/*', async route => {
    if (route.request().resourceType() === 'image') {
      blockedImages++;
      await route.abort();
      return;
    }
    await route.continue();
  });

  const imageRequest = page.waitForRequest(request => request.resourceType() === 'image');
  await page.setContent(`
    <h1>Image Test</h1>
    <img src="https://example.com/test-image.png" alt="Test Image">
  `);
  await imageRequest;
  expect(blockedImages).toBe(1);
});
