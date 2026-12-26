# Secure Coding

## Untrusted input

- Validate at the trust boundary (handler, message decoder, CLI parser) using allowlists:
  expected type, length, range, character set.
- Put a size limit on everything read from the network or from users: `http.MaxBytesReader`,
  `io.LimitReader`, WebSocket read limits, max frame and message sizes.
- Fuzz every parser of untrusted input (see testing/fuzz-and-benchmarks).
- Check bounds before narrowing integer conversions (`int64` → `int32`, `int` → `uint16`);
  gosec G115 flags these.

## Injection

- SQL: placeholders only — see database/sql-access.
- Commands: `exec.CommandContext(ctx, "/usr/bin/tool", arg1, arg2)` with separate arguments.
  Never `sh -c` with interpolated input. Use absolute paths and a minimal environment.
- HTML: `html/template`, never `text/template`, for anything a browser renders.
- Paths from untrusted input: open them through `os.Root` / `os.OpenInRoot` (Go 1.24), which
  blocks `..` and symlink escapes. `filepath.IsLocal` for validation-only checks.
- Outbound URLs supplied by users (SSRF): allowlist hosts, and block private, loopback and
  link-local addresses in a custom `net.Dialer.Control`.
- Reverse proxies: `httputil.ReverseProxy.Rewrite`, not `Director` (deprecated in Go 1.26 as
  unsafe).

## Authentication and authorization

- Deny by default. Every handler checks authorization for the specific object it touches
  (OWASP API1: broken object-level authorization), not just "is logged in".
- Rate-limit authentication and other expensive endpoints (`golang.org/x/time/rate`).
- Compare secrets and MACs with `hmac.Equal` or `subtle.ConstantTimeCompare`, never `==`.

## Output and logging

- Clients get generic error messages; details go to logs with a request ID.
- Never log secrets, tokens, passwords, keys or full request bodies. Sensitive types implement
  `slog.LogValuer` to redact themselves.

## Files and processes

- Secret files `0600`, directories `0700`. Write files atomically (temp file + rename).
- Run as a non-root user with the fewest privileges needed; drop capabilities in systemd or
  container settings.
- `unsafe`, `cgo` and `reflect`-based tricks require explicit review and a comment saying why.

## Automated checks

- `gosec` runs via golangci-lint; `govulncheck` runs in CI (see security/go-supply-chain).

Sources: https://go.dev/doc/security/best-practices, https://cheatsheetseries.owasp.org/,
https://owasp.org/API-Security/editions/2023/en/0x11-t10/, https://github.com/OWASP/Go-SCP,
https://pkg.go.dev/os#Root
