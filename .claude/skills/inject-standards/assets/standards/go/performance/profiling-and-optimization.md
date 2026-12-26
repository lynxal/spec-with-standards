# Performance

Correct and clear first. Optimize only with a benchmark or profile showing the problem, and keep
the measurement in the pull request.

## Measure

- CPU, heap, allocation, mutex and block profiles via `pprof` (`go test -cpuprofile`, or the
  pprof endpoints on an internal listener — see observability/metrics-and-tracing).
- Execution traces (`runtime/trace`) for latency and scheduling problems.
- `benchstat` to compare before and after (see testing/fuzz-and-benchmarks).
- `go build -gcflags=-m` to see what escapes to the heap.
- Profile-guided optimization: commit a representative production CPU profile as `default.pgo`
  in the main package for CPU-heavy services.

## Common, cheap wins

- Preallocate when the size is known: `make([]T, 0, n)`, `make(map[K]V, n)`.
- Build strings with `strings.Builder` or `bytes.Buffer`; use `strconv` instead of `fmt` in hot
  paths.
- Retaining a small part of a large buffer keeps the whole buffer alive. Copy it
  (`bytes.Clone`, `slices.Clone`) before storing.
- Reuse buffers with `sync.Pool` only after profiling shows allocation pressure. Pool pointers
  (`*bytes.Buffer`), reset before `Put`, and don't pool very large buffers.
- Reorder struct fields to cut padding only for types that exist in large numbers and show up in
  profiles.

## Runtime settings

- Go 1.25+ sets `GOMAXPROCS` from the container CPU limit automatically. Don't set it by hand
  or use `automaxprocs` unless measurements show a benefit.
- `GOMEMLIMIT` slightly below the container memory limit helps the GC work harder before an
  OOM kill when the live heap nears the limit. It can't save a program whose live data
  genuinely exceeds the limit. Tune `GOGC` only with measurements.
- Never call `runtime.GC()` or `debug.FreeOSMemory()` in production code paths.

## Concurrency and performance

- More goroutines aren't automatically faster. Measure, and bound concurrency
  (see concurrency/goroutine-lifecycle).

Sources: https://go.dev/doc/diagnostics, https://go.dev/doc/gc-guide, https://go.dev/doc/pgo,
https://go.dev/doc/go1.25#container-aware-gomaxprocs, https://pkg.go.dev/sync#Pool
