# Vue Security

Adds Vue-specific rules to the web profile's security/browser-security.

## Rules (Vue security guide)

- **Never use untrusted content as a component template** (Vue's "Rule No.1"). This is the same as
  letting attackers run JavaScript. Use the runtime-only build (the Vite default), and never
  compile templates from user data.
- Vue escapes text interpolation and attribute bindings automatically. Rely on that.
- `v-html`, `innerHTML` in render functions, and `domProps` with HTML strings are HTML injection
  risks. Don't use them with any untrusted data. If unavoidable, sanitize with DOMPurify
  immediately before rendering, and add a lint-disable comment with a reason.
- URL bindings (`:href`, `:src`) don't stop `javascript:` URLs. User-provided URLs are sanitized
  by the backend before they're stored. The frontend also allows only `https:` (and `mailto:`
  where needed) when rendering.
- Style bindings with user data can be used for clickjacking. Bind only specific properties
  (`:style="{ color: userColor }"`) with validated values, never a whole user-provided style
  object or string. Never render user content inside `<style>`.
- Never bind user-provided values to event handlers or render user-provided JavaScript.
- Review third-party components that render HTML or influence the DOM before adopting them.

Sources: https://vuejs.org/guide/best-practices/security.html,
https://eslint.vuejs.org/rules/no-v-html.html, https://github.com/cure53/DOMPurify
