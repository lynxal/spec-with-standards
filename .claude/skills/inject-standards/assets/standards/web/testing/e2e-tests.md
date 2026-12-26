# End-to-End Tests

Baseline: Playwright Test. E2E tests drive the built app in real browsers, the way users do.

## Rules (from Playwright's best practices)

- Test user-visible behaviour, not implementation details.
- Keep tests isolated. Each test gets a fresh browser context: its own storage, cookies and data.
  Share login state through a setup project that saves `storageState`, not by running tests in
  order.
- Use user-facing locators: `getByRole`, `getByLabel`, `getByText`, and `getByTestId` as a last
  resort. No CSS or XPath chains tied to the DOM structure.
- Use web-first assertions that wait and retry (`await expect(locator).toBeVisible()`). Never
  call `page.waitForTimeout()`, and never assert on a value read once.
- Don't test third-party sites or services you don't control. Mock them with `page.route()`.
- Run against all target browsers in CI (Chromium, Firefox, WebKit), as the scaffold configures.
- Lint tests with `eslint-plugin-playwright`.

## Setup

- Run E2E tests against a production build (`vite build` + `vite preview`, or the real server),
  started by Playwright's `webServer` option.
- Each test creates the data it needs through the API, not through the UI, and uses unique names
  so tests can run in parallel.
- CI settings: `forbidOnly: true`, a small number of retries, and `trace: 'on-first-retry'`. Upload
  the HTML report and traces as CI artifacts.
- A retried test that then passes still counts as flaky. Track flaky tests and fix them; never
  just raise the retry count.
- Add axe accessibility checks on key pages (see accessibility/accessibility).

Sources: https://playwright.dev/docs/best-practices, https://playwright.dev/docs/locators,
https://playwright.dev/docs/test-assertions, https://playwright.dev/docs/auth,
https://playwright.dev/docs/test-webserver, https://playwright.dev/docs/mock,
https://playwright.dev/docs/test-retries, https://playwright.dev/docs/accessibility-testing
