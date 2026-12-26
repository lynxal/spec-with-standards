# Calling HTTP APIs

The official sources cover `fetch` and validation separately, so this layout is largely
*(profile choice)*.

## One API layer

- All HTTP calls go through one small API module per backend (`src/api/`). Components and stores
  never call `fetch` directly.
- The API module owns: the base URL, credentials mode, headers, timeouts, response validation,
  and error mapping.
- If the backend publishes an OpenAPI or protobuf schema, generate the client types from it
  instead of writing them by hand.

## Rules

- Every request has a timeout and can be cancelled. Use `AbortSignal.timeout(ms)`, combined with
  the caller's signal via `AbortSignal.any([...])`. Cancel requests when the component or route
  that started them goes away.
- Check `response.ok` before reading the body. Map non-2xx responses to typed errors. Parse RFC
  9457 problem details when the backend sends them.
- Validate every response body at runtime against a schema (`zod` or `valibot`) before the rest
  of the app sees it. *(profile choice of library)* A schema mismatch is an error, not a cast.
- Send credentials with cookies (`credentials: 'include'` or `'same-origin'`), not with tokens
  read from `localStorage` (see security/browser-security).
- Only retry idempotent requests (`GET`, `PUT`, `DELETE`), with backoff and a limit.
- Show the user a useful message for expected errors (validation, not found, conflict, offline).
  Report unexpected errors to error tracking, without personal data or tokens.
- Don't put secrets, tokens or personal data in URLs; they end up in logs and history.

Sources: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch,
https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static,
https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static,
https://developer.mozilla.org/en-US/docs/Web/API/Response/ok, https://www.rfc-editor.org/rfc/rfc9457,
https://zod.dev/, https://valibot.dev/
