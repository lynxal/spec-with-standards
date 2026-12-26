# Error Handling

## Returning errors

- `error` is the last return value. On error, other return values are zero unless documented.
- Handle an error once: either deal with it (retry, fall back, log at the boundary) or return
  it. Never log *and* return the same error — it gets logged at every layer.
- Wrap with context about what this function was doing, using `%w`:
  `fmt.Errorf("open session %s: %w", id, err)`. Keep it short; no "failed to" / "error:"
  prefixes (they pile up in the chain).
- Use `%v` instead of `%w` when callers must not depend on the underlying error (e.g. hiding a
  driver error behind a domain boundary).
- Error strings: lowercase, no trailing punctuation, no newlines.
- Never return a typed nil pointer as `error` — return a literal `nil`.

## Checking errors

- `errors.Is(err, ErrNotFound)` for sentinels; `errors.As` (or `errors.AsType[*T](err)` on
  Go 1.26+) for types. Never compare with `==` on wrapped errors, never match `err.Error()` text.
- `errors.Join` to combine independent errors (validation, cleanup).
- Cancellation: `errors.Is(err, context.Canceled)` / `context.DeadlineExceeded`.

## Designing errors

- Opaque by default (`fmt.Errorf`). Export a sentinel only when callers need to branch on it;
  export a type only when callers need its fields. Exported errors are part of the API.
- Map infrastructure errors to domain errors at the adapter (`sql.ErrNoRows` → `ErrNotFound`).
- At the API edge, map domain errors to status codes in one place. Never send internal error
  text to clients; log it with a request ID and return a generic message.

## Ignored errors and cleanup

- Don't discard errors silently. If ignoring is correct, write `_ = f()` with a comment saying why.
- `Close` on a write path can lose data — return its error:

```go
func writeFile(path string, data []byte) (err error) {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer func() { err = errors.Join(err, f.Close()) }()
	_, err = f.Write(data)
	return err
}
```

## Panics

- Panic only for programmer errors and impossible states, or in `Must...` helpers used at
  package init. Never panic as a way to return an error from an API.
- Recover only at a defined boundary (an HTTP handler, a job worker), log the panic with its
  stack, and fail that unit of work. Don't recover and continue as if nothing happened. If
  state may be corrupted, let the process crash and let the supervisor restart it.
- Re-panic `http.ErrAbortHandler` in HTTP recovery middleware.

Sources: https://go.dev/blog/go1.13-errors, https://google.github.io/styleguide/go/decisions#errors,
https://google.github.io/styleguide/go/best-practices#error-handling,
https://github.com/uber-go/guide/blob/master/style.md#errors
