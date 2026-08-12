# AutomationExercise Smoke Tests

Playwright smoke coverage for [AutomationExercise.com](https://automationexercise.com/), including data-driven login, cart, quantity, total calculation, checkout, and payment-validation scenarios.

## Evidence screenshots

### Playwright test execution result

The report below shows 8 smoke tests passed with 0 failures, 0 flaky tests, and 0 skipped tests.

![Playwright smoke test results](docs/images/test-results-report.png)



```
npm install
npm run test:smoke
```

Selective suites:

```
npm run test:login
npm run test:cart
npm run test:checkout
```

The valid-login CSV row requires a real demo account supplied through environment variables:

```
$env:AE_TEST_EMAIL = 'your-test-account@example.com'
$env:AE_TEST_PASSWORD = 'your-test-password'
npm run test:login
```

Test data is stored in `data/login-credentials.csv` and `data/cart-items.csv`.
