# Logging and Tracing

Baseline: the `tracing` crate for events and spans, and `tracing-subscriber` in binaries.

## Libraries vs binaries

- Libraries depend only on `tracing` and use its macros. They never install a subscriber or
  print to stdout/stderr (Clippy `print_stdout`, `print_stderr`).
- Binaries install exactly one subscriber at the start of `main`: an `EnvFilter` (from
  `RUST_LOG`, with a safe default) and JSON output in production, readable output locally.

## Events

- Use structured fields, not string formatting: `info!(device_id = %id, attempts, "session
  started")`. Use `%` for `Display`, `?` for `Debug`.
- Messages are short, constant, lowercase strings; the variable parts go in fields.
- Field names are `snake_case` and consistent across the codebase (`device_id` everywhere, never
  `deviceId` in one place and `device` in another).
- Levels:

  | Level | Use for |
  |---|---|
  | `error` | an operation failed and someone must act |
  | `warn` | something unexpected that the program handled |
  | `info` | lifecycle events (startup, shutdown, a session opened or closed) |
  | `debug` | details useful when diagnosing |
  | `trace` | very verbose detail |

- Log an error once, where it's handled, with its full chain (`error = %format!("{err:#}")`, or
  `error = &err as &dyn std::error::Error`).

## Spans

- Wrap units of work (a request, a session, a job) in spans so every event inside carries their
  fields.
- `#[tracing::instrument(skip_all, fields(device_id = %id))]` records only the fields you list.
  Use `skip_all` by default so arguments (which may contain secrets) aren't recorded
  automatically.
- Spawned tasks keep their span with `.instrument(span)` (from `tracing::Instrument`).

## Never log

- Secrets, tokens, passwords, keys, full personal data or whole request and response bodies.
  Wrap secrets in `secrecy` types so `Debug` prints a placeholder.
- Security-relevant events (logins, permission denials, configuration changes) go to a separate
  audit target or event type, so they can be retained and protected separately. *(profile
  choice)*

Sources: https://docs.rs/tracing/latest/tracing/#in-libraries,
https://docs.rs/tracing/latest/tracing/attr.instrument.html,
https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html,
https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/index.html,
https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
