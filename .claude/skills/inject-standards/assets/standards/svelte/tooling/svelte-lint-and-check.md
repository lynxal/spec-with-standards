# Svelte Linting and Type Checking

Adds Svelte tooling to the web profile's tooling/lint-format-ci. Start from the
`eslint.config.js` that `sv add eslint` generates and tighten it.

## ESLint

- Keep the scaffold's base: `@eslint/js` recommended, `typescript-eslint`,
  `eslint-plugin-svelte`'s `recommended` and `prettier` configs, and `projectService` for
  `.svelte` and `.svelte.ts` files.
- Move typescript-eslint to the type-checked presets (`ts.configs.recommendedTypeChecked` with
  `projectService: true`) so floating promises and unsafe `any` are caught (see the web profile's
  tooling/lint-format-ci). *(profile choice)*
- Keep `svelte/no-at-html-tags` as an error. Exceptions need a disable comment with a reason.
- Report unused disable directives (`linterOptions.reportUnusedDisableDirectives: 'error'`).

## Type and compiler checks

- `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json --fail-on-warnings` runs in CI.
  This makes Svelte's compiler warnings, including its accessibility warnings, fail the build.
- Don't silence compiler accessibility warnings with `svelte-ignore` unless there's a written
  reason next to it.
- Keep `typescript` on 6.x. `svelte-check` doesn't support TypeScript 7 yet (see the web profile's
  conventions/typescript).
- The project `tsconfig.json` extends `$app/tsconfig` (SvelteKit 3) and only adds options on top.

Sources: https://svelte.dev/docs/cli/eslint, https://sveltejs.github.io/eslint-plugin-svelte/user-guide/,
https://sveltejs.github.io/eslint-plugin-svelte/rules/, https://svelte.dev/docs/cli/sv-check,
https://svelte.dev/docs/kit/migrating-to-sveltekit-3,
https://typescript-eslint.io/getting-started/typed-linting/
