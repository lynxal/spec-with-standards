# Vue Component Tests

Adds to the web profile's testing/unit-tests and testing/e2e-tests.

## Tools

- Vitest for unit, composable and component tests (Vue's recommendation; create-vue sets it up).
- Mount components with `@vue/test-utils` (the create-vue default) or `@testing-library/vue`.
  Prefer Testing Library-style queries by role and label in either case. *(profile choice)*
- Playwright for E2E (Vue's first recommendation).

## Rules

- Test what the component renders and emits for given props and user actions, not its internal
  state or method calls (Vue testing guide: test the public interface).
- Mount with real child components by default. Stub only heavy or irrelevant children (charts,
  maps), and say why.
- Provide real plugins per test: a fresh Pinia (`createTestingPinia` from `@pinia/testing`), and
  a router created with `createMemoryHistory()`.
- Await DOM updates after interactions (`await wrapper.trigger('click')`, or `await nextTick()`).
- Test emitted events by name and payload (`expect(wrapper.emitted('select')).toEqual([['42']])`).
- Test composables directly, or inside a minimal host component when they use lifecycle hooks or
  `inject` (Vue testing guide).
- Test files live in `src/**/__tests__/` (the create-vue convention) or next to the component.

```ts
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DeviceButton from '../DeviceButton.vue'

describe('DeviceButton', () => {
  it('emits select with the device id when clicked', async () => {
    const wrapper = mount(DeviceButton, { props: { deviceId: 'abc123' } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('select')).toEqual([['abc123']])
  })
})
```

Sources: https://vuejs.org/guide/scaling-up/testing.html, https://test-utils.vuejs.org/guide/,
https://testing-library.com/docs/vue-testing-library/intro/,
https://pinia.vuejs.org/cookbook/testing.html,
https://router.vuejs.org/guide/essentials/history-mode.html#Memory-mode
