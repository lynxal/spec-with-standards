# Synchronization

## Choosing a tool

- Mutex to protect shared state; channels to hand over ownership or to signal events. Use
  whichever makes the code simpler — channels are not automatically more idiomatic.
- `sync.Map` only for the cases its docs name: keys written once and read many times, or
  goroutines working on disjoint keys. Otherwise use a map plus a mutex.
- Atomics: the typed ones (`atomic.Int64`, `atomic.Bool`, `atomic.Pointer[T]`), not the
  function-style API.
- One-time init: `sync.Once`, `sync.OnceFunc`, `sync.OnceValue`.

## Mutexes

- Unexported field named `mu`, declared directly above the fields it guards:

```go
type Registry struct {
	log *slog.Logger

	mu       sync.Mutex
	sessions map[string]*Session // guarded by mu
}
```

- Never embed a mutex in an exported type; never copy a struct that contains one.
- Keep critical sections short. No I/O, no blocking channel operations, no calls to unknown
  code (callbacks, interface methods) while holding a lock.
- `defer mu.Unlock()` unless profiling shows the defer matters.
- `RWMutex` only when measurements show read contention; it's slower than `Mutex` otherwise.

## Channels

- Unbuffered or size 1 by default. Any other size needs a comment justifying it.
- The sender closes the channel; receivers never close. Close to broadcast "done".
- Set a channel variable to `nil` to disable its `select` case.
- Directional types in signatures: `<-chan T` for consumers, `chan<- T` for producers.

## Timers

- Since Go 1.23, unstopped timers and tickers are garbage-collected and `Reset`/`Stop` don't
  leave stale values in the channel. Still `defer ticker.Stop()` to make the lifetime clear.

## Verification

- `go test -race ./...` is required in CI. Integration and E2E binaries are built with `-race`
  when feasible.
- A data race is a bug, even if it looks harmless.
- Document on every exported type whether it is safe for concurrent use.

Sources: https://go.dev/ref/mem, https://go.dev/doc/articles/race_detector,
https://pkg.go.dev/sync, https://github.com/uber-go/guide/blob/master/style.md#channel-size-is-one-or-none,
https://go.dev/doc/go1.23#timer-changes
