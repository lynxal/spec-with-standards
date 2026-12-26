# Linting, Formatting and CI Gates

Rules that a tool can check are checked by a tool, in CI, on every pull request. Start from the
configuration the official scaffold generates (`npm create vue@latest`, `npx sv create`), then
tighten it.

## Tools

- **ESLint 10, flat config only** (`eslint.config.ts` or `.js`). The old `.eslintrc` format is no
  longer supported. Use `defineConfig` from `eslint/config`.
- **typescript-eslint.** Start from `recommended` and move to the type-checked presets
  (`recommendedTypeChecked`, or `strictTypeChecked`) with `parserOptions.projectService: true`.
  The type-checked presets add `no-floating-promises` and the `no-unsafe-*` rules.
  *(profile choice to use type-checked presets)*
- **The framework plugin**: `eslint-plugin-vue` or `eslint-plugin-svelte` (see vue/ or svelte/).
- **Prettier** for formatting, with `eslint-config-prettier` so ESLint doesn't fight it. Keep the
  scaffold's settings, and don't argue about them in review. *(profile choice; both official
  scaffolds offer it)*
- Optional: `oxlint` in front of ESLint for speed, as create-vue sets up, with
  `eslint-plugin-oxlint` turning off the duplicate ESLint rules.

## Required CI steps (in order)

1. `npm ci`
2. Format check: `prettier --check .`
3. Lint: `eslint . --max-warnings 0`
4. Type check: `vue-tsc --build`, `svelte-check --fail-on-warnings`, or `tsc --noEmit`
5. Unit and component tests: `vitest run --coverage`
6. Build: `vite build` (this is also where bundle budgets are checked)
7. E2E tests: `playwright test` against the built app (`vite preview` or the real server)
8. `npm audit --audit-level=high` (see security/supply-chain)

## Rules

- Lint warnings fail CI (`--max-warnings 0`). Either a rule is worth enforcing, or it's turned off
  in config with a comment saying why.
- A disable comment names the rule and gives a reason:
  `// eslint-disable-next-line @typescript-eslint/no-explicit-any -- third-party type is wrong`.
  Enable `linterOptions.reportUnusedDisableDirectives` so stale ones are removed.
- `package.json` scripts offer the same steps CI runs (`lint`, `format`, `type-check`,
  `test:unit`, `test:e2e`, `build`). CI calls those scripts, so local runs match CI.
- Generated files (API clients, route types) are excluded from linting and never edited by hand.

Sources: https://eslint.org/docs/latest/use/configure/configuration-files,
https://eslint.org/docs/latest/use/migrate-to-10.0.0,
https://typescript-eslint.io/getting-started/typed-linting/,
https://typescript-eslint.io/users/configs/,
https://eslint.org/docs/latest/use/configure/rules#disable-rules,
https://prettier.io/docs/integrating-with-linters, https://oxc.rs/docs/guide/usage/linter.html,
https://github.com/vuejs/create-vue, https://svelte.dev/docs/cli/sv-create
