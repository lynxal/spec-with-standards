# Secure Coding

Safe Rust prevents memory-safety bugs, not logic bugs. These rules cover what the compiler
doesn't.

## Arithmetic and indexing

- In release builds, integer overflow wraps silently. Where a value comes from outside or feeds a
  size, index or money calculation, use `checked_*` (and handle `None`), `saturating_*`, or
  `wrapping_*` when wrapping is intended (ANSSI LANG-ARITH).
- Don't override `overflow-checks` or `debug-assertions` in `[profile.dev]` or `[profile.test]`
  (ANSSI DENV-CARGO-OPTS). Enabling `overflow-checks = true` in `[profile.release]` is allowed
  and recommended for security-sensitive services. *(profile choice)*
- Index with `get()` on untrusted positions (ANSSI LANG-ARRINDEXING). Clippy
  `indexing_slicing` can enforce this in parser modules.
- Convert between integer types with `TryFrom`, never with a narrowing `as` (Clippy `cast_*`
  lints).

## Untrusted input

- Limit every input before processing it: request bodies, messages, file sizes, collection
  lengths, nesting depth and string lengths.
- Deserialize into typed structs. Use `#[serde(deny_unknown_fields)]` on config and API input
  where unknown fields indicate a mistake.
- Regular expressions from untrusted sources: the `regex` crate guarantees linear-time matching,
  but still cap pattern size (`RegexBuilder::size_limit`) and haystack length.
- Never use `fancy-regex` or other backtracking engines on untrusted patterns.

## Injection

- Run programs with `std::process::Command` and separate `.arg()` calls. Never pass user input
  to `sh -c`. Use absolute program paths, or validate against an allowlist.
- SQL uses bind parameters only, never `format!` (see database/sql-access).
- HTML output goes through a template engine that escapes by default.
- Paths from users: reject absolute paths and `..` components, join to a fixed base, and open with
  `O_NOFOLLOW` semantics or the `cap-std` crate for directory-confined access. Remember that
  "canonicalize then check prefix" is racy. *(profile choice for `cap-std`)*
- Outbound requests to URLs or hosts supplied by users (SSRF): build the URL yourself from an
  allowlisted host where you can. When any public host must be reachable:
  - give that `reqwest::Client` a custom `dns_resolver` that drops loopback, private,
    link-local (cloud metadata `169.254.169.254`), shared `100.64.0.0/10`, unique-local and
    NAT64 addresses, after `IpAddr::to_canonical()` so IPv4-mapped IPv6 can't slip through.
    The client then connects only to the addresses that passed the check (no DNS rebinding gap).
    `IpAddr::is_global` is still unstable, so write the check explicitly.
  - check IP-literal hosts yourself: reqwest doesn't call the resolver for them
  - turn off redirects (`redirect(Policy::none())`) and proxies (`no_proxy()`) on that client
  - back this up with egress firewall rules where the platform allows

## Services

- Check authorization on every object access, not just authentication at the edge.
- Rate limit authentication and other expensive endpoints.
- Compare secrets in constant time (`subtle::ConstantTimeEq`), never with `==`.
- Files with secrets are created with mode `0o600` (`std::os::unix::fs::OpenOptionsExt::mode`)
  and directories with `0o700`.
- Don't rely on `Drop` alone for security-critical cleanup such as zeroing secrets; drops are
  skipped by `mem::forget`, leaks and aborts (ANSSI LANG-DROP-SEC).
- Logs never contain secrets, tokens or full personal data (see observability/logging-and-tracing).

Sources: https://anssi-fr.github.io/rust-guide/ (LANG-ARITH, LANG-ARRINDEXING, DENV-CARGO-OPTS,
LANG-DROP-SEC), https://doc.rust-lang.org/cargo/reference/profiles.html#overflow-checks,
https://docs.rs/regex/latest/regex/#untrusted-input,
https://doc.rust-lang.org/std/process/struct.Command.html, https://docs.rs/cap-std,
https://docs.rs/subtle, https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html,
https://docs.rs/reqwest/latest/reqwest/struct.ClientBuilder.html#method.dns_resolver,
https://doc.rust-lang.org/std/net/enum.IpAddr.html#method.to_canonical,
https://owasp.org/Top10/
