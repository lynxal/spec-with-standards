# npm Supply Chain

npm packages can run code on your machine and in CI at install time, and they ship code to every
user. Treat dependencies as code you're responsible for.

## Lockfile and installs

- Use one package manager per repository, recorded in `package.json` (`packageManager` field).
  Commit its lockfile.
- CI and builds install with `npm ci` (or the equivalent frozen-lockfile command), which fails
  if `package.json` and the lockfile disagree.
- Never commit `.npmrc` files containing tokens. CI gets registry tokens from its secret store.

## Install scripts

- Install scripts of dependencies don't run unless reviewed. npm 12 blocks them by default and
  records approvals in the `allowScripts` field of `package.json` (`npm approve-scripts`). On npm
  11, set `strict-allow-scripts=true` in the project `.npmrc` to get the same effect.
- Approve a package's scripts only after checking what they do.

## Choosing and updating packages

- Every new dependency is justified in the pull request: what it's for, maintenance activity,
  download count, size, and its own dependencies. Prefer platform APIs and the framework's
  official packages.
- Wait before installing freshly published versions: set `min-release-age` (for example 7 days)
  in `.npmrc`, so compromised releases are usually caught before you install them.
  *(profile choice of number)*
- Update regularly with a bot (Renovate or Dependabot), one major update per pull request,
  after reading the changelog.
- Run `npm audit --audit-level=high` (or an equivalent scanner) in CI, and on a schedule for new
  advisories.
- Don't install from git URLs or tarballs in production code (`allow-git=none`).

## Publishing (libraries)

- Publish from CI with npm trusted publishing (OIDC) and provenance, never from a laptop with a
  long-lived token.
- Use 2FA on every npm account with publish rights.

Sources: https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html,
https://docs.npmjs.com/cli/v12/commands/npm-ci,
https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts,
https://docs.npmjs.com/cli/v12/using-npm/config, https://docs.npmjs.com/trusted-publishers,
https://docs.npmjs.com/generating-provenance-statements,
https://docs.npmjs.com/cli/v12/commands/npm-audit
