# Browser Security

The browser runs every script on the page with the user's privileges. XSS turns into account
takeover. These rules sit on top of the framework's own security page (see vue/ or svelte/).

## XSS

- Let the framework escape output. Template interpolation (`{{ }}` in Vue, `{ }` in Svelte) is
  safe for text.
- Never render raw HTML from untrusted data (`v-html`, `{@html}`, `innerHTML`,
  `insertAdjacentHTML`, `document.write`). If you must render user-supplied HTML, sanitize it with
  DOMPurify immediately before rendering. *(profile choice of sanitizer; OWASP recommends it)*
- Never build URLs for `href`/`src` from user input without checking the scheme. Allow only
  `https:` (and `mailto:` where needed); block `javascript:` and `data:`.
- Never pass user input to `eval`, `new Function`, `setTimeout(string)`, or into a `style`/`<style>`
  block.

## Content Security Policy

- Production sends a strict CSP: `script-src` with nonces or hashes (no `'unsafe-inline'`, no
  `'unsafe-eval'`), `object-src 'none'`, `base-uri 'none'`, `frame-ancestors` set. Start in
  `Content-Security-Policy-Report-Only` mode and move to enforcing.
- Also send `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  and `Strict-Transport-Security` (HTTPS only).

## Sessions and tokens

- Store session credentials in `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookies. Don't
  store session IDs or tokens in `localStorage` or `sessionStorage`; any script can read them
  (OWASP HTML5 cheat sheet).
- Cookie-authenticated state-changing requests are protected against CSRF: `SameSite` cookies plus
  an origin check or CSRF token on the server.
- Don't keep secrets in the frontend bundle. Everything shipped to the browser is public (see
  config/environment).

## Other browser APIs

- `postMessage`: always pass an exact target origin, and check `event.origin` on receipt.
- Links with `target="_blank"` to other sites use `rel="noopener noreferrer"`.
- Third-party scripts are loaded only from approved origins, with Subresource Integrity
  (`integrity` attribute) for files you don't host.
- Never log tokens or personal data to the console or to error-reporting services.

Sources: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html,
https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity,
https://github.com/cure53/DOMPurify
