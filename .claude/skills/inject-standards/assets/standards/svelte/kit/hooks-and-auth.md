# Hooks, Sessions and Auth

## `handle`

- Authenticate in the `handle` hook (`src/hooks.server.ts`): read the session cookie, look up the
  session, and put the user on `event.locals.user` (typed in `App.Locals`). Pages and actions read
  it from `locals`.
- Compose several hooks with `sequence(...)` from `@sveltejs/kit/hooks`.
- Use an established library (Better Auth, which the Svelte CLI can set up) or follow the Lucia
  guide for session-based auth. Don't invent your own session scheme. *(profile choice between
  the two)*

## Sessions and cookies

- Prefer server-side sessions with a random ID in a cookie, which can be revoked immediately,
  over long-lived JWTs (SvelteKit auth docs compare the trade-off).
- Set cookies with `cookies.set(name, value, { httpOnly: true, secure: true, sameSite: 'lax',
  path: '/' })`. SvelteKit sets `httpOnly` and `secure` by default, and from SvelteKit 3 the path
  defaults to `'/'`. Keep those defaults.
- Never return session IDs or tokens in page data. Everything `load` returns is sent to the
  browser.

## Authorization

- Check permissions in every server `load`, action and `+server.ts` handler that touches protected
  data, against `locals.user`. Layout checks alone aren't enough: they don't re-run for every
  request, and endpoints don't go through them.
- Check object-level access (is this user allowed to see *this* device?), not just "logged in".

## Errors

- `handleError` (in `hooks.server.ts`) logs unexpected errors with full detail on the server, and
  returns only a safe `{ message }` and an error ID to the client. In SvelteKit 3 it receives all
  errors, including validation errors (`kind: 'validation'`), and can set the status code.
- Never send stack traces, SQL, or upstream error messages to the client.

Sources: https://svelte.dev/docs/kit/hooks, https://svelte.dev/docs/kit/auth,
https://svelte.dev/docs/kit/@sveltejs-kit#Cookies, https://svelte.dev/docs/kit/errors,
https://svelte.dev/docs/cli/better-auth, https://lucia-auth.com/,
https://svelte.dev/docs/kit/migrating-to-sveltekit-3
