# HTTP Services and REST APIs

Resource and method design follows Google's API Improvement Proposals (AIP); error bodies follow
RFC 9457.

## Server setup

- Use `net/http` with `http.ServeMux` method-and-path patterns (`"GET /v1/devices/{id}"`,
  Go 1.22). Add a third-party router only for a concrete missing feature.
- Every `http.Server` sets `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout` (or per-handler
  deadlines via `http.ResponseController`), `IdleTimeout` and `MaxHeaderBytes`.
- Limit request bodies with `http.MaxBytesReader`.
- Graceful shutdown: on ctx done, call `srv.Shutdown(shutdownCtx)` with a timeout; treat
  `http.ErrServerClosed` from `ListenAndServe` as a clean exit.
- Middleware order: panic recovery → request ID → logging/metrics → authentication →
  authorization → handler.
- Separate `/healthz` (process alive) and `/readyz` (ready for traffic).

## Clients

- Never use `http.DefaultClient` or `http.Get` for remote calls. One shared `*http.Client` per
  upstream with `Timeout` set, created at startup and injected.
- Build requests with `http.NewRequestWithContext`. Always close the body, and drain it if you
  want the connection reused.
- Retry only idempotent requests, with capped exponential backoff and jitter.

## Resource design (AIP)

- Resources are plural nouns: `/v1/devices/{device}/sessions/{session}`.
- Standard methods: List `GET /devices`, Get `GET /devices/{id}`, Create `POST /devices`,
  Update `PATCH /devices/{id}`, Delete `DELETE /devices/{id}`. Custom actions:
  `POST /devices/{id}:reboot`.
- List endpoints paginate with `page_size` and an opaque `page_token`, never unbounded results.
- Non-idempotent creates accept a client `request_id` so retries don't duplicate.
- Major version in the path (`/v1`). Within a version, only add — never rename, remove or change
  the type of a field.

## Payloads

- JSON field names: one casing for the whole API (snake_case or camelCase), set with explicit
  struct tags. Use `omitzero` (Go 1.24) for optional fields.
- Times are RFC 3339 in UTC. Money is integer minor units or a decimal string, never a float.
- Validate every request at the handler boundary before calling domain code.
- Decode with size limits. Reject unknown fields on internal and admin APIs; public clients
  should tolerate unknown fields in responses.

## Errors

- Respond with `application/problem+json` (RFC 9457): `type`, `title`, `status`, `detail`, plus
  a stable machine-readable code.
- Map domain errors to status codes in one function. Never put internal error text, stack
  traces or SQL in responses; log them with the request ID instead.

## Browser-facing endpoints

- Cookie-authenticated endpoints use `http.CrossOriginProtection` (Go 1.25) against CSRF.
- CORS: explicit allowlist of origins. Never `*` together with credentials.

## Contract

- The OpenAPI document in `api/` is the source of truth (hand-written or generated — pick one
  per project and check it in CI).

Sources: https://google.aip.dev/, https://www.rfc-editor.org/rfc/rfc9457,
https://go.dev/blog/routing-enhancements, https://pkg.go.dev/net/http,
https://owasp.org/API-Security/editions/2023/en/0x11-t10/
