# Answers

## Task 1 — Network Interception

### What is network interception and why is it useful in testing?

Network interception is the process of observing, modifying, mocking, or blocking browser network traffic. It makes tests deterministic and allows testing success, failure, and edge cases without depending on a live backend.

### What is the difference between intercepting a request and mocking a response?

Intercepting a request means observing or handling the outgoing request. Mocking a response means returning controlled data, usually with `route.fulfill()`, instead of using the real service.

### When would you mock an API response instead of calling the real API?

When the backend is unavailable, slow, unstable, costly, destructive, or when a specific response such as HTTP 500 must be tested reliably.

### How many network requests are made when loading the homepage?

In this self-contained suite, loading the homepage with `setContent()` makes zero external network requests. Clicking **Load Users** makes one `GET https://api.test/users` request and receives one response.

### What is the largest resource?

There are no external homepage resources in this self-contained suite, so there is no largest external resource to compare.

## Task 3 — Multi-Browser Testing

### Which browser does Playwright use by default?

Chromium.

### What is WebKit and which browser uses it?

WebKit is an open-source browser engine used by Safari. Playwright's `webkit` project provides Safari-engine coverage.

## Task 5 — Video Recording

### In what scenarios would you enable video for all tests instead of only failures?

For diagnosing intermittent failures, debugging CI-only behavior, investigating visual or timing issues, reviewing complex user flows, or keeping an audit/replay record of every test.

## Task 7 — Mobile Emulation

### What is the difference between mobile emulation and testing on a real device?

Mobile emulation simulates settings such as viewport, user agent, touch, and device scale factor in a desktop browser engine. It does not fully reproduce real hardware, operating-system behavior, sensors, performance, browser limitations, or real network conditions.

## Review Questions

1. `page.route()` intercepts a network request.
2. `route.fulfill()` returns a fake response; `route.abort()` cancels the request.
3. `trace: 'on-first-retry'` records a trace when a failed test is retried for the first time.
4. Run `npx playwright test --project=firefox`.
5. Trace Viewer replays test actions with screenshots, DOM snapshots, network activity, console messages, and errors.
6. False. Mobile emulation does not test on a real iOS device.
7. `screenshot: 'only-on-failure'` saves screenshots only for failed tests.
8. Use `devices['iPhone 12']`.

## Images

![HTML report](<D:/playwright project/show-report.png>)

![Failure screenshot](<D:/playwright project/test-results/desktop-smoke--smoke-intentional-failure-for-evidence-chromium/test-failed-1.png>)
