# Performance

Correct and clear first. Optimize only with a benchmark or profile showing the problem, and keep
the measurement in the pull request.

## Measure

- Always measure release builds (`--release`). Debug builds are often 10–100x slower and tell
  you nothing.
- Profile with a sampling profiler (`perf`, `samply`, Instruments). For readable stacks in
  release builds, set `debug = "line-tables-only"` in a profiling profile.
- Benchmark with `criterion` (see testing/fuzz-property-bench), and compare before and after on
  the same machine.

## Build configuration

- Tune `[profile.release]` only with measurements:
  - `lto = "thin"` or `"fat"`
  - `codegen-units = 1`
  - `panic = "abort"` (smaller and faster, but `catch_unwind` stops working)
- Don't turn off `overflow-checks` or `debug-assertions` in dev or test profiles (ANSSI
  DENV-CARGO-OPTS).
- Profile-guided optimization (`cargo pgo`) is an option for CPU-bound services with a
  representative workload.

## Common, cheap wins

- Preallocate when the size is known: `Vec::with_capacity`, `String::with_capacity`.
- Avoid needless allocation: borrow (`&str`, `&[T]`), use `Cow` when a value is usually borrowed,
  and avoid `.clone()` and `.to_string()` in hot loops.
- Use iterators instead of collecting into a temporary `Vec` that's read only once.
- Buffer I/O: `BufReader` and `BufWriter`, and flush explicitly.
- The default `HashMap` hasher resists HashDoS. Switch to a faster hasher only for keys an
  attacker can't control.
- Add `#[inline]` only when a profile shows a missed cross-crate inline. The compiler already
  inlines within a crate.

## Async

- Large futures cost memory and copies. Box them (Clippy `large_futures`).
- Don't spawn a task per tiny item. Batch, or bound concurrency with a `Semaphore`.

Sources: https://nnethercote.github.io/perf-book/,
https://nnethercote.github.io/perf-book/build-configuration.html,
https://nnethercote.github.io/perf-book/hashing.html,
https://nnethercote.github.io/perf-book/inlining.html,
https://doc.rust-lang.org/cargo/reference/profiles.html,
https://anssi-fr.github.io/rust-guide/ (DENV-CARGO-OPTS)
