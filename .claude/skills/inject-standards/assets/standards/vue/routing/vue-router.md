# Routing with Vue Router

Baseline: Vue Router 5. It is the same API as Vue Router 4, with optional file-based routing (the
former `unplugin-vue-router`) built in.

## Rules

- Choose one route definition style per project: a route table in `router/index.ts` (the
  create-vue default), or file-based routing via `vue-router/vite`. Don't mix them.
  *(profile choice)*
- Route components are lazy-loaded so each page is its own chunk:
  `component: () => import('@/views/DeviceView.vue')`. Only the landing view may be imported
  eagerly.
- Give every route a `name` and navigate by name with typed params
  (`router.push({ name: 'device', params: { id } })`), not with hand-built path strings.
- Route params and query values are user input. Validate them, for example in a route guard or
  at the top of the view, before using them. Handle invalid ones with a not-found page.
- Navigation guards return a value (`false`, a route location, or nothing), instead of using the
  deprecated `next()` callback.
- Type route `meta` (augment `RouteMeta`) for flags like `requiresAuth`. Check them in one global
  `beforeEach` guard.
- Guards only improve the user experience. Real authorization happens on the server for every
  request (see the web profile's security/browser-security).
- Add a catch-all route (`/:pathMatch(.*)*`) that renders a not-found view.
- Update the document title and move focus on route change (see the web profile's
  accessibility/accessibility).
- Use `scrollBehavior` to restore scroll position on back and forward navigation.

Sources: https://router.vuejs.org/guide/,
https://router.vuejs.org/guide/migration/v4-to-v5.html,
https://router.vuejs.org/guide/advanced/lazy-loading.html,
https://router.vuejs.org/guide/advanced/navigation-guards.html,
https://router.vuejs.org/guide/advanced/meta.html,
https://router.vuejs.org/guide/essentials/dynamic-matching.html#Catch-all-404-Not-found-Route,
https://router.vuejs.org/guide/advanced/scroll-behavior.html
