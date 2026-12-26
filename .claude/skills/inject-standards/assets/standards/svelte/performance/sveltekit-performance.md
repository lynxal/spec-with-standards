# SvelteKit Performance

Adds to the web profile's performance/web-performance.

## Rules (SvelteKit performance docs)

- SvelteKit already splits code per route, preloads on link hover (`data-sveltekit-preload-data`)
  and avoids hydration refetches. Don't disable these defaults without a measured reason.
- Avoid waterfalls: start independent requests in parallel inside `load`. Return slow,
  non-essential promises without awaiting them so the page streams, and render them with
  `{#await}`.
- Load data on the server close to the database, and keep `load` responses small.
- Choose the rendering mode per route: prerender pages that don't change per request
  (`export const prerender = true`), and use SSR for the rest. Disable SSR only for pages that
  can't render on the server.
- Use `@sveltejs/enhanced-img` for local images (modern formats, sizes, dimensions).
- Use `$state.raw` for large API data, and keyed `{#each}` blocks.
- Measure with the browser's performance tools and field Web Vitals before optimizing.

Sources: https://svelte.dev/docs/kit/performance, https://svelte.dev/docs/kit/load#Streaming-with-promises,
https://svelte.dev/docs/kit/page-options, https://svelte.dev/docs/kit/link-options,
https://svelte.dev/docs/kit/images, https://svelte.dev/docs/svelte/best-practices
