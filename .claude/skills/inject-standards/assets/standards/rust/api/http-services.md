# HTTP Services and Clients

Baseline: `axum` on Tokio, with `tower-http` middleware for servers and `reqwest` for clients.
*(profile choice)*

## Server

- Every route goes through limits:
  - request timeout (`tower_http::timeout::TimeoutLayer`)
  - body size: axum's default limit is 2 MB for body extractors; set it to fit the endpoint
    with `DefaultBodyLimit::max(n)`
  - a concurrency limit where load is bursty
- Graceful shutdown: `axum::serve(listener, app).with_graceful_shutdown(token.cancelled_owned())`
  (see concurrency/task-lifecycle).
- Validate input in extractors or right after them. Deserialize into typed structs with
  `#[serde(deny_unknown_fields)]` where strictness matters.
- Handlers return `Result<T, AppError>`, where `AppError: IntoResponse` maps domain errors to
  status codes. Error bodies use RFC 9457 problem details (`application/problem+json`) and never
  contain internal error text, stack traces or SQL.
- Log 5xx errors with the full error chain on the server side, and correlate with a request ID
  (`tower_http::request_id`).
- Health endpoints: `/healthz` (process alive) and `/readyz` (dependencies ready) on an internal
  listener.
- Version the API in the path (`/v1/...`). Resource design, pagination and naming follow the same
  rules as any HTTP API (Google AIP guidance).

## Browser-facing endpoints

- CORS: `tower_http::cors::CorsLayer` with an explicit list of origins, methods and headers.
  Never use `CorsLayer::permissive()` or `very_permissive()` in production; the second one
  reflects any origin and allows credentials. tower-http panics at startup if you combine
  `Any` origins with `allow_credentials(true)`.
- CSRF on cookie-authenticated routes: reject state-changing requests (`POST`, `PUT`, `PATCH`,
  `DELETE`) that carry `Sec-Fetch-Site: cross-site`. When the header is missing, compare
  `Origin` with your own origin and reject on mismatch or `Origin: null` (OWASP). Go's
  `http.CrossOriginProtection` implements the same check and is a useful reference.
  Session cookies also set `SameSite`, but only as an extra layer.

## Client

- Create one `reqwest::Client` and reuse it; it holds the connection pool.
- Always set timeouts: `reqwest` has no overall timeout by default. Set `.timeout()` and
  `.connect_timeout()` on the builder.
- Check the status (`.error_for_status()`) before using the body, and limit response sizes you
  read into memory.
- TLS: use rustls, with certificate verification on (see security/crypto-and-secrets).

Sources: https://docs.rs/axum/latest/axum/,
https://docs.rs/axum/latest/axum/extract/struct.DefaultBodyLimit.html,
https://docs.rs/axum/latest/axum/serve/struct.Serve.html#method.with_graceful_shutdown,
https://docs.rs/tower-http/latest/tower_http/, https://docs.rs/reqwest/latest/reqwest/,
https://docs.rs/tower-http/latest/tower_http/cors/struct.CorsLayer.html,
https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#fetch-metadata-headers,
https://pkg.go.dev/net/http#CrossOriginProtection,
https://www.rfc-editor.org/rfc/rfc9457, https://google.aip.dev/
