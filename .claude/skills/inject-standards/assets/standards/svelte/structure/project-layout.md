# SvelteKit Project Layout

Baseline: Svelte 5 in runes mode, SvelteKit 3, Vite 8, TypeScript 6.x. Inherits the `web` profile
for TypeScript, browser security, testing, accessibility and tooling.

## Start from the official scaffold

- Create projects with `npx sv create` (template `minimal`, types `ts`) and add the official
  add-ons: `prettier`, `eslint`, `vitest`, `playwright`, and the adapter for your host. Keep the
  generated layout and configs, and tighten them as the standards say.
- Upgrade major versions with the official migrations (`npx sv migrate sveltekit-3`), then fix
  what they report.

## Layout

```
vite.config.ts        # all SvelteKit options live in the sveltekit() plugin (no svelte.config.js)
package.json          # "imports": { "#lib": ..., "#lib/*": ... }
src/
  app.html  app.d.ts  # App.Locals, App.Error, App.PageData types
  env.ts              # declared environment variables (see config/sveltekit-env)
  hooks.server.ts     # handle, handleError (see kit/hooks-and-auth)
  lib/
    components/
    server/           # server-only code: database, secrets, auth
    *.svelte.ts       # shared reactive state and logic
  routes/
    +layout.svelte
    +page.svelte  +page.ts  +page.server.ts  +server.ts
```

- SvelteKit 3 has no `svelte.config.js`. Configure everything through the `sveltekit()` Vite
  plugin options.
- Import shared code through `#lib/...`, the Node subpath alias SvelteKit 3 scaffolds. `$lib` is
  no longer generated.
- Server-only code lives in any `server` directory or in files with a `server` segment
  (`db.server.ts`, `server.ts`). SvelteKit refuses to bundle these into client code.
- Keep route files thin. Put data access, validation and business logic in `#lib/server/...`
  modules, and call them from `load` functions, actions and endpoints.
- Force runes mode for the project's own files, as the scaffold does
  (`compilerOptions.runes`).

Sources: https://svelte.dev/docs/cli/sv-create, https://svelte.dev/docs/kit/project-structure,
https://svelte.dev/docs/kit/migrating-to-sveltekit-3, https://svelte.dev/docs/kit/@sveltejs-kit-vite,
https://svelte.dev/docs/kit/server-only-modules, https://svelte.dev/docs/cli/sv-migrate
