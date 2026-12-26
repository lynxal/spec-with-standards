# Goroutine Lifecycle

Every goroutine has an owner, a way to be told to stop, and someone who waits for it to finish.

## Rules

- No fire-and-forget goroutines. The function that starts a goroutine is responsible for
  stopping it and waiting for it (or hands that job to a type with `Run(ctx)` / `Close`).
- Prefer synchronous APIs. Let the caller add concurrency; it's hard to remove later.
- Don't start goroutines in constructors or `init`. Provide `Run(ctx) error` that blocks until
  ctx is done, or `Start` + `Close`/`Shutdown` that waits.
- Groups of tasks that can fail: `errgroup.WithContext` — the first error cancels the others and
  is returned from `Wait`.
- Groups that can't fail: `sync.WaitGroup.Go` (Go 1.25).
- Fan-out over input of unknown size is always bounded: `g.SetLimit(n)` or a fixed worker pool.
- Long-running loops select on `ctx.Done()`:

```go
func (p *Poller) Run(ctx context.Context) error {
	t := time.NewTicker(p.interval)
	defer t.Stop()
	for {
		select {
		case <-ctx.Done():
			return nil // a requested stop is not an error
		case <-t.C:
			if err := p.poll(ctx); err != nil {
				p.log.WarnContext(ctx, "poll failed", "err", err)
			}
		}
	}
}
```

- Return `nil` (not `ctx.Err()`) from a worker on a requested shutdown, so a clean stop isn't
  reported as a failure.

## Panics in goroutines

- A panic in any goroutine crashes the whole process. `errgroup` deliberately does *not* recover
  or forward panics.
- Recover only at a defined boundary (per request, per job), log the value with
  `debug.Stack()`, and turn it into an error for that unit of work.
- For daemons supervised by systemd or Kubernetes, crashing on an unexpected panic and being
  restarted is often safer than continuing with possibly corrupted state. Decide per service and
  document it.

## Leak detection

- Use `go.uber.org/goleak` (`goleak.VerifyTestMain(m)`) in packages that start goroutines.
- Every blocking send or receive in a goroutine has an exit path (ctx, close, or buffered
  channel sized so the send can't block).

Sources: https://google.github.io/styleguide/go/decisions#goroutine-lifetimes,
https://github.com/uber-go/guide/blob/master/style.md#dont-fire-and-forget-goroutines,
https://pkg.go.dev/golang.org/x/sync/errgroup, https://go.dev/blog/pipelines
