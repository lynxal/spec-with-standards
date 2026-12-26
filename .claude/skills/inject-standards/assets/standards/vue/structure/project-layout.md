# Vue Project Layout

Baseline: Vue 3.5, Composition API with `<script setup lang="ts">`, Vite, Vue Router 5, Pinia 4,
TypeScript 6.x. Inherits the `web` profile for TypeScript, security, testing, accessibility and
tooling.

## Start from the official scaffold

- Create projects with `npm create vue@latest` (create-vue) and enable TypeScript, Router, Pinia,
  Vitest, Playwright, ESLint and Prettier. Keep its file layout and configs; tighten them as the
  standards say instead of replacing them.
- Plain Vue + Vite SPA is the baseline. Use Nuxt only when you need server-side rendering or
  static generation, and then follow Nuxt's own conventions.

## Layout

```
src/
  main.ts            # createApp, install router and pinia, mount
  App.vue
  router/index.ts    # route table
  stores/            # Pinia stores (one per domain concept)
  api/               # HTTP layer (see web api/http-client)
  composables/       # shared use* functions
  components/        # shared components
  views/             # route-level components
  features/<name>/   # optional: views, components and stores of one feature together
  assets/
e2e/                 # Playwright tests
```

- As the app grows, group code by feature (`features/devices/...`) instead of growing flat
  `components/` and `stores/` folders. *(profile choice)*
- One component per `.vue` file (Vue style guide: component files).
- Route-level components live in `views/` and are lazy-loaded (see routing/vue-router).
- Use the scaffold's `@/` path alias for imports from `src/`.

Sources: https://vuejs.org/guide/quick-start.html, https://github.com/vuejs/create-vue,
https://vuejs.org/style-guide/rules-strongly-recommended.html#component-files,
https://vuejs.org/guide/scaling-up/sfc.html, https://vuejs.org/guide/extras/composition-api-faq.html
