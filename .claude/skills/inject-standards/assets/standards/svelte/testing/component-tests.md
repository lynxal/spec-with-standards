# Svelte Component Tests

Adds to the web profile's testing/unit-tests and testing/e2e-tests. Follow the setup that
`sv add vitest` generates.

## Setup (the scaffold's split)

- **client** Vitest project: component tests in `*.svelte.spec.ts` / `*.svelte.test.ts`, run in a
  real browser through Vitest browser mode (`@vitest/browser-playwright`) with
  `vitest-browser-svelte`'s `render`.
- **server** Vitest project: plain logic, `load` functions, actions and server modules in
  `*.spec.ts`, run in Node.
- E2E with Playwright, in `*.e2e.ts` files.
- `expect.requireAssertions: true` stays on.

## Rules

- Test components through what the user sees and does: render with props, find elements by role
  or label, interact, and assert on the DOM and on callback props.
- Tests that use runes (`$state`, `$derived`) must be in files whose name contains `.svelte`
  (`counter.svelte.test.ts`), so the compiler processes them.
- Test `load` functions and actions as plain functions with a constructed event. Test end-to-end
  behaviour (cookies, redirects, progressive enhancement) with Playwright.
- Wrap effects created in tests in `$effect.root` and clean them up, as the Svelte testing docs
  show.
- Don't test framework behaviour (routing, CSRF) unless you configured it.

```ts
// DeviceButton.svelte.spec.ts
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import DeviceButton from './DeviceButton.svelte';

describe('DeviceButton', () => {
	it('calls onselect with the device id when clicked', async () => {
		const onselect = vi.fn();
		render(DeviceButton, { deviceId: 'abc123', onselect });
		await page.getByRole('button', { name: 'abc123' }).click();
		expect(onselect).toHaveBeenCalledWith('abc123');
	});
});
```

Sources: https://svelte.dev/docs/svelte/testing, https://svelte.dev/docs/cli/vitest,
https://vitest.dev/guide/browser/, https://github.com/vitest-community/vitest-browser-svelte,
https://svelte.dev/docs/cli/playwright
