# Node, Packages and Versions

## Runtime and package manager

- Build and CI run on a Node.js LTS line still in support: Node 26 (Active LTS) or Node 24
  (Maintenance LTS). Record it in `.nvmrc` (or `.node-version`) and in `package.json` `engines`.
- Set `engine-strict=true` in the project `.npmrc` so installs fail on the wrong Node version, as
  the SvelteKit scaffold does.
- One package manager per repository, recorded in the `packageManager` field. The examples in
  these standards use npm.
- `package.json` sets `"type": "module"`. All code and config files are ES modules.

## Dependencies

- Runtime libraries go in `dependencies`. Tooling, types and test libraries go in
  `devDependencies`.
- Use caret ranges (`^1.4.0`), the npm default. The lockfile pins exact versions. Pin exactly
  only with a comment saying why.
- Keep the framework's packages on matching versions (for example `vue`, `vue-router`, `pinia`,
  `@vitejs/plugin-vue`, `vue-tsc`; or `svelte`, `@sveltejs/kit`, `@sveltejs/vite-plugin-svelte`,
  `svelte-check`). Upgrade them together.
- Major upgrades follow the official migration guide, using the provided codemods where they exist
  (`npx sv migrate ...`), one major upgrade per pull request.
- TypeScript stays on 6.x for Vue and Svelte projects until their tooling supports 7 (see
  conventions/typescript).
- Remove unused dependencies. Check with `npx knip` or a similar tool. *(profile choice)*

## Path aliases

- Prefer Node subpath imports (`"imports": { "#lib/*": "./src/lib/*" }` in `package.json`).
  TypeScript, Vite and Node all understand them, and SvelteKit 3 scaffolds them. Where a framework
  scaffold uses `paths` aliases instead (`@/*` in create-vue), keep its convention.

Sources: https://github.com/nodejs/release#release-schedule,
https://docs.npmjs.com/cli/v12/using-npm/config#engine-strict,
https://nodejs.org/api/packages.html (subpath imports, packageManager),
https://docs.npmjs.com/cli/v12/configuring-npm/package-json,
https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html
