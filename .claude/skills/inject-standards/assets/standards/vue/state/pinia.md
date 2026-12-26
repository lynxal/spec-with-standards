# State Management with Pinia

Pinia is Vue's recommended store for state shared across components.

## When to use a store

- Local component state stays in the component (`ref`). Share it through props and events
  between a parent and its children.
- Put state in a store when unrelated components share it, or when it must survive route
  changes: the current user, settings, cached domain data.
- Don't copy server data into a store without a reason. A composable that fetches per view is
  often enough.

## Rules

- One store per domain concept (`useAuthStore`, `useDeviceStore`), in `stores/<name>.ts`. The id
  passed to `defineStore` matches the name.
- Write setup stores (`defineStore('devices', () => { ... })`), the same style as components:
  `ref` for state, `computed` for getters, functions for actions. *(profile choice; Pinia
  supports both)*
- In a setup store, return **all** state refs. Pinia can't track, inspect or hydrate state that
  isn't returned.
- Components change store state only through actions, not by assigning to the state from
  outside. Actions contain the logic, call the API layer, and handle errors. *(profile choice)*
- Destructure state and getters with `storeToRefs(store)`. Destructure actions directly from the
  store.
- Stores may use other stores inside actions and getters. Avoid circular reads during setup.
- Never put secrets or tokens in store state that's persisted to `localStorage` (see the web
  profile's security/browser-security).
- In tests, create a fresh Pinia per test (`setActivePinia(createPinia())`), or use
  `@pinia/testing`'s `createTestingPinia` for component tests.

Sources: https://vuejs.org/guide/scaling-up/state-management.html,
https://pinia.vuejs.org/core-concepts/, https://pinia.vuejs.org/core-concepts/#Setup-Stores,
https://pinia.vuejs.org/core-concepts/#Destructuring-from-a-Store,
https://pinia.vuejs.org/cookbook/composing-stores.html,
https://pinia.vuejs.org/cookbook/testing.html
