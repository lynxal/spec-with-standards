# Shared State

## Rules

- **No shared mutable state on the server.** A module-level variable on the server is shared by
  every user and request. Never store user data in one. Put per-request data in `event.locals`,
  and per-page data in what `load` returns.
- **No side effects in `load`.** A `load` function returns data. It doesn't write to stores or
  module variables.
- Share client state through context (`createContext`) scoped to the part of the app that needs
  it. That also prevents leaks between users during server-side rendering.
- Reusable reactive logic lives in `.svelte.ts` modules, as classes with `$state` fields or
  functions returning objects with getters. Don't use stores for new code.
- Read page information from `$app/state` (`page`, `navigating`, `updated`). `$app/stores` was
  removed in SvelteKit 3.
- State that should survive a reload or be shareable (filters, tabs, pagination) goes in the URL
  search params.
- Ephemeral UI state that should survive back/forward navigation (scroll inside a panel, a draft
  form) uses snapshots (`export const snapshot` in `+page.svelte`).
- Component state survives navigation between pages that use the same component. Values that
  depend on `data` must be `$derived`, not copied once.

Sources: https://svelte.dev/docs/kit/state-management, https://svelte.dev/docs/kit/$app-state,
https://svelte.dev/docs/kit/snapshots, https://svelte.dev/docs/svelte/context,
https://svelte.dev/docs/svelte/best-practices
