# Context

## Rules

- Any function that blocks, does I/O, or can take long takes `ctx context.Context` as its first
  parameter. Never pass `nil`; use `context.TODO()` while migrating.
- Don't store a context in a struct. The exception is a type that *is* one operation (like
  `http.Request`).
- Every `WithCancel`/`WithTimeout`/`WithDeadline` is followed by `defer cancel()`.
- Put a timeout on every outbound call (HTTP, DB, RPC) at the call site or in the client.
- Check `ctx.Done()` in long loops and pass ctx into every blocking call inside them.
- Process shutdown: `signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)`. On Go 1.26+,
  `context.Cause(ctx)` says which signal arrived.
- Work that must finish after the request is cancelled (an audit write, a cleanup):
  `context.WithoutCancel(ctx)` plus its own `WithTimeout`. Never use it to escape deadlines.
- Use `context.WithCancelCause` / `context.Cause` when the reason for cancellation matters.

## Values

- Only request-scoped data that crosses API boundaries: request ID, trace span, authenticated
  principal. Never optional parameters, never dependencies (loggers, DB handles, config).
- Keys are an unexported named type, so they can't collide with other packages:

```go
type ctxKey int

const requestIDKey ctxKey = iota

func WithRequestID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, requestIDKey, id)
}

func RequestIDFrom(ctx context.Context) (string, bool) {
	id, ok := ctx.Value(requestIDKey).(string)
	return id, ok
}
```

- Do **not** use `var key = &struct{}{}` as keys. Pointers to zero-size values may compare
  equal, so two such keys can collide and overwrite each other.
- Never use built-in types (`string`, `int`) as keys (staticcheck SA1029 flags this).

Sources: https://pkg.go.dev/context, https://go.dev/blog/context,
https://go.dev/blog/context-and-structs, https://go.dev/ref/spec#Comparison_operators
