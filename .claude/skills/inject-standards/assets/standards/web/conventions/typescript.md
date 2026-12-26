# TypeScript

All frontend code is TypeScript. Baseline: **TypeScript 6.x**. TypeScript 7 (the native compiler)
has no programmatic API yet, so Vue and Svelte tooling (Volar, `vue-tsc`, `svelte-check`,
`typescript-eslint`) still needs 6.x. Move to 7 when those tools support it.

## Compiler settings

- `strict` is on (the default since 6.0). Never turn it off, and don't weaken its parts
  (`strictNullChecks`, `noImplicitAny`, `useUnknownInCatchVariables`).
- Also enable these *(profile choice)*:
  - `noUncheckedIndexedAccess`: indexing returns `T | undefined`
  - `noImplicitOverride`
  - `noFallthroughCasesInSwitch`
  - `verbatimModuleSyntax`: type-only imports must say `import type`
- Type checking runs in CI as its own step (`vue-tsc --noEmit`, `svelte-check`, or `tsc --noEmit`).
  The bundler strips types without checking them.
- Don't use options deprecated in 6.0 (`baseUrl`, `moduleResolution: node`, `target: es5`,
  `outFile`); they are errors in 7.0. Use `paths` with relative targets, or package `imports`
  (`#/...`), for path aliases.

## Types

- No `any`. Use `unknown` and narrow it, or a precise type. If `any` is unavoidable, suppress the
  lint rule on that line with a comment saying why (Google TS guide).
- Data from outside the program (HTTP responses, `localStorage`, `postMessage`, URL params) is
  `unknown` until a runtime schema validates it (see api/http-client). Never `as`-cast it into
  shape.
- Type assertions (`as`) and non-null assertions (`!`) need a comment explaining why they're
  safe. Prefer narrowing (`if`, `in`, type guards).
- Use `interface` for object shapes and `type` for unions, tuples and mapped types (Google TS
  guide).
- Prefer string-literal unions (`type Status = 'idle' | 'loading' | 'error'`) over `enum`.
  *(profile choice)* Never use `const enum` (Google TS guide).
- Make switches over unions exhaustive (typescript-eslint `switch-exhaustiveness-check`, or an
  `assertNever(x: never)` default).
- Mark data `readonly` when it isn't meant to change. Use `const` by default.

## Code

- Named exports only, no `export default`, except where the framework requires one (component
  files, config files) (Google TS guide).
- Naming: `UpperCamelCase` for types and components, `lowerCamelCase` for variables and functions,
  `CONSTANT_CASE` for module-level constants. No `I` prefix on interfaces and no `_` prefix for
  private members.
- `===` and `!==` only.
- Every promise is awaited, returned, or explicitly handled; no floating promises
  (typescript-eslint `no-floating-promises`). Use `async`/`await` instead of `.then` chains.
- Throw `Error` objects (or subclasses), never strings. Catch variables are `unknown`; narrow
  them before use.

Sources: https://www.typescriptlang.org/tsconfig/,
https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html,
https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/,
https://google.github.io/styleguide/tsguide.html, https://typescript-eslint.io/rules/,
https://vite.dev/guide/features.html#typescript
