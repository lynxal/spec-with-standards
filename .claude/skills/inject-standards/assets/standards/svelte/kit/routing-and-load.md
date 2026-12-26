# Routing and Loading Data

## Route files

- `+page.svelte` renders; `+page.server.ts` loads data and handles form actions on the server;
  `+page.ts` loads data on both server and client; `+server.ts` is an API endpoint;
  `+layout.*` files wrap child routes.
- Use **server `load`** (`+page.server.ts`) for anything touching the database, secrets,
  private environment variables or internal services. Use **universal `load`** (`+page.ts`) only
  to fetch public APIs, or to return non-serializable values such as components.
- Type everything with the generated `./$types` (`PageServerLoad`, `PageProps`, `LayoutProps`,
  `Actions`).

## `load` functions

- `load` returns data and has no side effects (see state/shared-state).
- Use the `fetch` passed to `load`, not the global one. It forwards cookies, works with relative
  URLs, and avoids a second request during hydration.
- Load independent data in parallel (`Promise.all`), and avoid waterfalls of `await parent()`.
- Check authorization in every server `load` that returns protected data. A check in a parent
  layout doesn't run for every request (see kit/hooks-and-auth).
- Expected failures use `error(status, message)` (SvelteKit 3: the message is always a string,
  extra fields go in a third argument) and `redirect(status, location)`. Unexpected errors are
  thrown normally and reach `handleError`.
- Validate `params` and `url.searchParams`. Use param matchers (`defineParams` from
  `@sveltejs/kit/params`) for route-level format checks.

## Endpoints and navigation

- `+server.ts` handlers return `Response.json(...)` and `new Response(...)` (the `json`/`text`
  helpers are deprecated in SvelteKit 3).
- Navigate with links where possible. `goto()` is for programmatic navigation and rejects for URLs
  that don't match a route.
- Use `refreshAll()` instead of the deprecated `invalidateAll()`, and prefer targeted
  `invalidate(url)` / `depends(...)`.

Sources: https://svelte.dev/docs/kit/routing, https://svelte.dev/docs/kit/load,
https://svelte.dev/docs/kit/errors, https://svelte.dev/docs/kit/advanced-routing,
https://svelte.dev/docs/kit/$app-navigation, https://svelte.dev/docs/kit/migrating-to-sveltekit-3
