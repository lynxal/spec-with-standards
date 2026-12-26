# SvelteKit Security

Adds SvelteKit-specific rules to the web profile's security/browser-security.

## Rules

- **CSRF**: SvelteKit's origin check for form submissions is always on in SvelteKit 3. Allow a
  specific cross-origin site only through `csrf.trustedOrigins`, and never use `['*']`.
  Cross-origin form posts without a `Content-Type` header are rejected.
- **CSP**: configure `csp` in the `sveltekit()` plugin options with strict directives. SvelteKit
  adds nonces or hashes for the scripts and styles it generates. Use `%sveltekit.nonce%` for
  scripts you add to `app.html`. Start with `reportOnly`, then enforce.
- **Secrets stay on the server**: private environment variables come from `$app/env/private`,
  which can't be imported into browser code. Server-only modules (`server/` directories and
  `*.server.ts` files) can't be imported into client code either. Keep database clients, API
  keys and auth logic there.
- **Data sent to the browser**: everything returned from `load` (server or universal) is
  serialized into the page. Return only the fields the page needs, never whole database rows.
- **Raw HTML**: `{@html}` is not allowed with untrusted data. Sanitize with DOMPurify immediately
  before rendering if it can't be avoided, and add a lint-disable comment with a reason
  (`svelte/no-at-html-tags`).
- **Redirects**: SvelteKit 3 requires opting in to external redirects with the `external` option.
  Pass an array of allowed origins (`redirect(303, url, { external: ['https://id.example.com'] })`),
  not `true`, and never redirect to a URL taken unchecked from the request.
- **Headers**: set security headers (HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `frame-ancestors` via CSP) in `handle` with `setHeaders`, or at the proxy.
- **Endpoints**: `+server.ts` handlers are public HTTP APIs. Authenticate, authorize, validate
  input and limit body size in each one.

Sources: https://svelte.dev/docs/kit/@sveltejs-kit-vite,
https://svelte.dev/docs/kit/migrating-to-sveltekit-3, https://svelte.dev/docs/kit/environment-variables,
https://svelte.dev/docs/kit/server-only-modules, https://svelte.dev/docs/svelte/@html,
https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-html-tags/,
https://svelte.dev/docs/kit/hooks
