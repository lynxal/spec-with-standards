# Environment and Configuration

## Everything in the bundle is public

- Values that reach browser code ship to every user. Never put secrets (API keys with write
  access, database URLs, signing keys) in client code or client-exposed variables.
- Vite exposes only variables prefixed with `VITE_` to client code (`import.meta.env.VITE_*`).
  Don't widen `envPrefix` to cover secret names. SvelteKit separates public and private
  variables itself (see svelte/).
- Keep secrets on the server: a backend, or the framework's server-only code. Pass the browser
  only what it needs.

## Rules

- Commit `.env.example` listing every variable, with dummy values and comments. Never commit
  `.env`, `.env.local` or `.env.*.local` (Vite treats `*.local` as local-only).
- Type every variable (augment `ImportMetaEnv` in `env.d.ts`, with `strictImportMetaEnv` so
  unknown keys are errors), and validate required ones at startup with a schema. Fail with a
  clear message instead of running with `undefined`.
- Read environment variables in one config module, and import typed values from there. No
  scattered `import.meta.env` reads.
- Build once, deploy many: where the same build goes to several environments, load
  per-environment settings at runtime (a `/config.json` fetched at startup, or server-rendered
  values) instead of baking them in at build time. *(profile choice)*
- Feature flags have an owner and a removal date. Dead flags are deleted.

Sources: https://vite.dev/guide/env-and-mode.html,
https://vite.dev/config/shared-options.html#envprefix,
https://svelte.dev/docs/kit/environment-variables, https://12factor.net/config
