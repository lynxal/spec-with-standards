# Web Performance

## Targets

- Core Web Vitals at the 75th percentile of real page loads:
  - Largest Contentful Paint (LCP) ≤ 2.5 s
  - Interaction to Next Paint (INP) ≤ 200 ms
  - Cumulative Layout Shift (CLS) ≤ 0.1
- Measure in the field (the `web-vitals` library reporting to your telemetry), not only in
  Lighthouse on a fast laptop.

## Loading

- Split code by route with dynamic `import()`, so each page loads only what it needs.
- Set a bundle size budget per entry point and check it in CI. *(profile choice of numbers)*
- Check bundle contents before adding a dependency. Prefer small libraries, and import only what
  you use.
- Images: modern formats (AVIF or WebP), explicit `width` and `height` (prevents layout shift),
  `loading="lazy"` below the fold, and `fetchpriority="high"` on the LCP image.
- Fonts: `font-display: swap`, a subset, and a preload for the main font.
- Serve static assets with content hashes in file names and long-lived `Cache-Control`
  (`immutable`). HTML is revalidated.

## Runtime

- Keep long tasks (over 50 ms) off the main thread. Break up work, or move it to a Web Worker.
- Render long lists with virtualization.
- Debounce input-driven work such as search-as-you-type.
- Don't read layout (`offsetHeight`, `getBoundingClientRect`) right after writing styles in a loop.
- Optimize only after measuring: a profile in browser devtools, or field data showing the problem.

Sources: https://web.dev/articles/vitals, https://web.dev/articles/lcp, https://web.dev/articles/inp,
https://web.dev/articles/cls, https://github.com/GoogleChrome/web-vitals,
https://web.dev/articles/optimize-long-tasks,
https://vite.dev/guide/features.html#dynamic-import
