# Unit and Component Tests

Baseline: Vitest, configured through the project's Vite config.

## What to test where

- **Unit tests** cover logic with no DOM: utilities, stores, validation schemas, API-layer
  mapping. They run in Node.
- **Component tests** render one component and interact with it like a user. Run them in a real
  browser with Vitest browser mode (the SvelteKit scaffold's default), or in `jsdom` (create-vue's
  default). See vue/ or svelte/ for the framework's testing library.
- **E2E tests** cover whole user journeys (see testing/e2e-tests). Don't re-test in E2E what
  component tests already cover.

## Rules

- Test behaviour the user or caller can see, not implementation details. Query elements by role,
  label or text (`getByRole('button', { name: 'Save' })`), never by CSS class or component
  internals.
- Each test sets up its own state. No order dependence, and no state shared through module-level
  variables. Reset stores and mocks between tests (`restoreMocks: true` in config, or
  `vi.restoreAllMocks()`).
- Mock at the network boundary (Mock Service Worker, or a fake API module), not inside
  components. *(profile choice)*
- Time-dependent code uses fake timers (`vi.useFakeTimers()`), never real waits.
- Every test asserts something. Enable `expect.requireAssertions`, as the SvelteKit scaffold
  does.
- Name test files after the unit (`format-date.spec.ts`), next to the code or in `__tests__/`,
  following the scaffold's convention.
- Don't commit `.only` or `.skip`. Lint for them with `@vitest/eslint-plugin`.
- Measure coverage (`vitest run --coverage`, v8 provider) to find untested code. Don't chase a
  percentage with meaningless tests.

Sources: https://vitest.dev/guide/, https://vitest.dev/guide/browser/,
https://vitest.dev/guide/mocking, https://vitest.dev/guide/coverage,
https://vitest.dev/config/expect#expect-requireassertions,
https://testing-library.com/docs/guiding-principles, https://mswjs.io/docs/
