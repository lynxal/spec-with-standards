# Composables

Composables are functions that use the Composition API to wrap reusable stateful logic.

## Rules (Vue docs: conventions and best practices)

- Name them `useXxx` in camelCase, in files named after the function
  (`composables/useDeviceStatus.ts`).
- Accept refs, getters or plain values for inputs (type `MaybeRefOrGetter<T>`), and read them
  with `toValue()`. If the composable reacts to an input, read it inside `watch`/`watchEffect`/
  `computed` so it's tracked.
- Return a plain object of refs, not a `reactive()` object, so callers can destructure it and
  keep reactivity: `const { status, error } = useDeviceStatus(id)`.
- Clean up every side effect (event listeners, timers, subscriptions) in `onUnmounted()`, or with
  `onScopeDispose()` for composables that may run outside components.
- Call composables only synchronously in `<script setup>` or `setup()`. `<script setup>` is
  the only place where calling one after an `await` is safe.
- Extract a composable when logic is reused, or to split a large component into named pieces.
  Don't wrap a single `ref` in a composable.
- Use VueUse for common browser and utility composables before writing your own.
  *(profile choice)*
- Test composables directly. If one uses lifecycle hooks or `inject`, test it inside a small
  host component (Vue testing guide: testing composables).

Sources: https://vuejs.org/guide/reusability/composables.html,
https://vuejs.org/api/reactivity-utilities.html#tovalue,
https://vuejs.org/api/reactivity-advanced.html#onscopedispose,
https://vuejs.org/guide/scaling-up/testing.html#testing-composables, https://vueuse.org/
