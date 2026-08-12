# Advanced Playwright Test Suite

A self-contained Playwright Test project demonstrating network interception, API mocking, multi-browser testing, mobile emulation, test tags, and failure artifacts.

## Coverage

*   Mock a successful products API response with `route.fulfill()`.
*   Mock a `500` API response and verify the error state.
*   Capture and verify network requests.
*   Mock a login API response.
*   Block image requests with `route.abort()`.
*   Run desktop tests on Chromium, Firefox, and WebKit.
*   Run mobile tests on Pixel 5 and iPhone 12 emulations.
*   Capture screenshots and videos on failure.
*   Capture a trace on the first retry.
*   Generate an HTML report.

## Requirements

*   Node.js 18 or newer
*   npm

## Installation

Install the project dependencies:

```
npm install
```

Install the Playwright browsers:

```
npx playwright install chromium firefox webkit
```

## Run the tests

Run the complete suite:

```
npx playwright test
```

Run one browser project:

```
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

Run tests by tag:

```
npx playwright test --grep @smoke
npx playwright test --grep @mock
npx playwright test --grep @mobile
```

List all discovered tests without running them:

```
npx playwright test --list
```

## HTML report

The test run creates an HTML report in `playwright-report/`. Open it with:

```
npx playwright show-report
```

Example report:

![Playwright HTML report](./show-report.png)

## Failure artifacts

The configuration stores these artifacts in `test-results/`:

*   Screenshot: only when a test fails
*   Video: retained when a test fails
*   Trace: recorded on the first retry

Open a trace with:

```
npx playwright show-trace test-results/<test-folder>/trace.zip
```

The intentional failure test is kept skipped in the final clean suite. To generate evidence artifacts, temporarily remove `skip` from the test in `tests/desktop/smoke.spec.js`, run it, and then restore `test.skip`.

## Project structure

```
.
|-- tests/
|   |-- desktop/
|   |   |-- network.spec.js
|   |   `-- smoke.spec.js
|   `-- mobile/
|       `-- mobile.spec.js
|-- playwright.config.js
|-- package.json
`-- show-report.png
```