# Vue Linting and Type Checking

Adds Vue tooling to the web profile's tooling/lint-format-ci. Start from create-vue's
`eslint.config.ts` and tighten it.

## ESLint

```ts
import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility'
import skipFormatting from 'eslint-config-prettier/flat'

export default defineConfigWithVueTs(
  { name: 'app/files-to-lint', files: ['**/*.{vue,ts,mts,tsx}'] },
  globalIgnores(['**/dist/**', '**/coverage/**']),
  pluginVue.configs['flat/recommended'],     // scaffold uses flat/essential; recommended adds style-guide rules
  vueTsConfigs.recommendedTypeChecked,       // scaffold uses recommended; type-checked adds no-floating-promises etc.
  pluginVueA11y.configs['flat/recommended'],
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  skipFormatting,
)
```

- Use `eslint-plugin-vue`'s `flat/recommended` preset, which covers the style guide's essential,
  strongly recommended and recommended rules. The scaffold's `flat/essential` covers only the
  first group.
- Use `@vue/eslint-config-typescript` with `vueTsConfigs.recommendedTypeChecked` (or
  `strictTypeChecked`) for type-aware rules in `.vue` files.
- Add `eslint-plugin-vuejs-accessibility` for template accessibility checks. *(profile choice)*
- Keep the scaffold's Vitest and Playwright ESLint plugins for test files, and its oxlint setup
  if present.

## Type checking

- `vue-tsc --build` (the scaffold's `type-check` script) runs in CI. Vite doesn't type-check.
- Keep `typescript` on 6.x. Volar and `vue-tsc` don't support TypeScript 7 yet (see the web
  profile's conventions/typescript).
- Keep the scaffold's split tsconfig files (`tsconfig.app.json`, `tsconfig.node.json`,
  `tsconfig.vitest.json`) and add the extra compiler options there.

Sources: https://eslint.vuejs.org/user-guide/, https://eslint.vuejs.org/rules/,
https://github.com/vuejs/eslint-config-typescript,
https://github.com/vue-a11y/eslint-plugin-vuejs-accessibility,
https://vuejs.org/guide/typescript/overview.html, https://github.com/vuejs/language-tools,
https://github.com/vuejs/create-vue
