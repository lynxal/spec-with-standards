# Logging

## Rules

- Use `log/slog`. Create the logger once in `main` and inject it. `slog.SetDefault` only in
  `main` (it also redirects the old `log` package).
- JSON handler in production, text handler for local development. The level is configurable,
  and changeable at runtime through a `slog.LevelVar` if the service needs it.
- Messages are short constant lowercase strings; variable data goes in attributes:
  `log.InfoContext(ctx, "session opened", "device_id", id, "duration", d)`.
- Attribute keys are `snake_case` and stable across the codebase — dashboards and alerts
  depend on them. Shared keys (`device_id`, `request_id`, `err`) are defined once as constants.
- Use the `...Context` methods so the handler can add request and trace IDs from ctx.
- Hot paths: `LogAttrs` with typed attributes (`slog.String`, `slog.Int`) to avoid allocations.
- Library packages don't log. They return errors, or accept a `*slog.Logger` if logging is
  their job.
- Log an error once, where it's handled — not at every layer it passes through.
- Fan out to several destinations with `slog.NewMultiHandler` (Go 1.26).

## Levels

| Level | Use for |
|---|---|
| Debug | Detail for developers; off in production by default |
| Info | Lifecycle and business events: started, connected, session opened/closed |
| Warn | Something went wrong but was handled: retry, fallback, rejected input |
| Error | Needs a human: a failed operation that wasn't recovered |

## Never log

- Secrets, tokens, passwords, private keys, session cookies.
- Full request or response bodies, or personal data beyond what's needed to debug.
- Types holding sensitive data implement `slog.LogValuer` so they redact themselves:

```go
type Token string

func (Token) LogValue() slog.Value { return slog.StringValue("[REDACTED]") }
```

## Audit events

- Security-relevant events (login, permission change, session start/end, rejection) go out as
  structured audit events with a fixed set of fields, emitted exactly once per event, and are
  kept separate from debug logs.

Sources: https://pkg.go.dev/log/slog, https://go.dev/blog/slog,
https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
