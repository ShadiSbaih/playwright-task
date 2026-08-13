# AutomationExercise Smoke Tests

Playwright smoke coverage for [AutomationExercise.com](https://automationexercise.com/), including data-driven login, cart, quantity, total calculation, checkout, and payment-validation scenarios.

## Evidence screenshots

### Playwright test execution result

The report below shows 8 smoke tests passed with 0 failures, 0 flaky tests, and 0 skipped tests.

![Playwright smoke test results](docs/images/test-results-report.png)

### Login-to-order CSV scenarios

The CSV-driven end-to-end order scenarios completed successfully: 3 passed.

![Login-to-order CSV scenario results](docs/images/login-to-order-results.png)



```
npm install
npm run test:smoke
```

Selective suites:

```
npm run test:login
npm run test:cart
npm run test:checkout
npm run test:orders
```

The valid-login CSV row requires a real demo account supplied through environment variables:

```
$env:AE_TEST_EMAIL = 'your-test-account@example.com'
$env:AE_TEST_PASSWORD = 'your-test-password'
npm run test:login
```

Test data is stored in `data/login-credentials.csv` and `data/cart-items.csv`.

The login-to-order scenarios are defined in `data/order-scenarios.csv`. Each run
checks the cart row count and quantities against that file, completes checkout,
and updates the scenario's `status` column to `PASS` or `FAIL`. The order suite
reads the `valid_login` row from `data/login-credentials.csv`; its placeholders
are resolved from `AE_TEST_EMAIL` and `AE_TEST_PASSWORD`, so real passwords are
not committed to the repository.
