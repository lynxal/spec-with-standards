# SvelteKit Environment Variables

SvelteKit 3 replaces the `$env/*` modules (deprecated, removed in SvelteKit 4) with explicitly
declared variables. This adds to the web profile's config/environment.

## Rules

- Declare every variable in `src/env.ts` with `defineEnvVars` from `@sveltejs/kit/env`. Each
  entry has a validation `schema` (zod, valibot, or a function). Invalid values stop the app from
  starting.
- Variables are private by default and are imported from `$app/env/private`, which browser code
  can't import. Mark a variable `public: true` only if it's safe to show every user; public ones
  come from `$app/env/public`.
- Variables are dynamic (read at runtime) by default. Use `static: true` only for values that
  should be inlined at build time, such as a public flag that removes dead code.
- Use `building` from `$app/env` to make a variable optional at build time but required at
  startup.
- Validation also runs when Vitest starts, so CI and local test runs must provide the required
  variables (dummy values are fine).
- Never use `$env/*` or `$app/environment` in new code. Migrate existing uses when touching the
  file.
- Commit `.env.example`; never commit `.env` or `.env.local`.

```ts
// src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';
import { building } from '$app/env';
import * as v from 'valibot';

export const variables = defineEnvVars({
	DATABASE_URL: { schema: building ? v.optional(v.string()) : v.pipe(v.string(), v.url()) },
	PUBLIC_SUPPORT_EMAIL: { public: true, schema: v.pipe(v.string(), v.email()) }
});
```

Sources: https://svelte.dev/docs/kit/environment-variables, https://svelte.dev/docs/kit/$app-env,
https://svelte.dev/docs/kit/@sveltejs-kit-env, https://svelte.dev/docs/kit/migrating-to-sveltekit-3
