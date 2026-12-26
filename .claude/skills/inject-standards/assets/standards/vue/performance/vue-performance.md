# Vue Performance

Adds to the web profile's performance/web-performance. Measure first with Vue DevTools and
browser profiling, then apply the fix that matches the problem.

## Page load (Vue performance guide)

- Lazy-load routes and heavy components (`defineAsyncComponent(() => import(...))`).
- Check what new dependencies add to the bundle. Prefer tree-shakeable ESM libraries.

## Updates

- **Props stability**: pass child components only the values they need, so unrelated changes
  don't re-render every child. For example, pass `active: item.id === activeId` instead of
  `activeId` to each list item.
- **Computed stability**: computeds that build new objects trigger updates every time. Return
  primitives, or compare before returning.
- Use `v-once` for content that never changes after the first render, and `v-memo` for large
  `v-for` lists whose items rarely change. Use them only after profiling.

## General

- Virtualize large lists (hundreds of rows or more) with a list virtualization library instead
  of rendering every row.
- Use `shallowRef` / `shallowReactive` for large immutable data, so Vue doesn't make every nested
  object reactive.
- Avoid unnecessary component abstractions in large lists. Each component instance costs memory
  and render time.

Sources: https://vuejs.org/guide/best-practices/performance.html,
https://vuejs.org/guide/components/async.html, https://vuejs.org/api/built-in-directives.html#v-memo,
https://devtools.vuejs.org/
