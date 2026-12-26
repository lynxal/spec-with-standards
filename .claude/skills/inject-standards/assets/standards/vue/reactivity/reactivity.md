# Reactivity

## State

- Use `ref()` for reactive state by default, as the Vue docs recommend. `reactive()` loses
  reactivity when destructured or reassigned, and can't hold primitives.
- Use `shallowRef()` for large data that's replaced as a whole (API results, big lists), so Vue
  doesn't make every nested object reactive.
- Never destructure a `reactive()` object or a store without `toRefs()` / `storeToRefs()`; the
  destructured values stop updating.

## Derived values

- Anything computed from other state is a `computed()`, not a watcher that writes to another ref.
- Computed getters are pure: no side effects, no async work, no state changes.
- Keep computeds stable: if a computed returns a new object each time, dependents re-render even
  when nothing changed. Return primitives, or compare before returning (Vue performance guide:
  computed stability).

## Watchers

- Use `watch` / `watchEffect` only for side effects (fetching data, writing to `localStorage`,
  syncing with non-Vue code).
- Watch a getter for a single prop or field: `watch(() => props.id, load)`. Don't deep-watch
  large objects; watch the specific fields you need.
- Clean up in watchers (abort requests, clear timers) with `onWatcherCleanup()` (Vue 3.5) or the
  `onCleanup` argument.
- Create watchers synchronously in `setup`, so Vue stops them when the component unmounts. A
  watcher created later (after an `await`, or in a callback) must be stopped manually.

## Async data

- Track loading and error state explicitly (`isLoading`, `error`) and render all three states:
  loading, error and data.
- Cancel outdated requests when inputs change or the component unmounts (`AbortController`),
  so a slow old response can't overwrite a newer one.

Sources: https://vuejs.org/guide/essentials/reactivity-fundamentals.html,
https://vuejs.org/guide/essentials/computed.html, https://vuejs.org/guide/essentials/watchers.html,
https://vuejs.org/api/reactivity-core.html#onwatchercleanup,
https://vuejs.org/guide/best-practices/performance.html#computed-stability,
https://vuejs.org/guide/best-practices/performance.html#reduce-reactivity-overhead-for-large-immutable-structures
