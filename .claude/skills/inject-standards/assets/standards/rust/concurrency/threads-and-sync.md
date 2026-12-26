# Threads and Synchronization

## Rules

- Let the type system do the work. `Send` and `Sync` decide what may cross threads; don't work
  around them with `unsafe impl` (see unsafe/unsafe-code).
- Use `std::thread::scope` when threads borrow local data. It joins every thread before
  returning, so no thread outlives the data.
- Keep every `JoinHandle` and join it. A thread that panics returns `Err` from `join()`; handle
  it instead of discarding it.
- Shared mutable state: `Arc<Mutex<T>>` or `Arc<RwLock<T>>`. Keep lock scopes short, don't call
  unknown code (callbacks, I/O) while holding a lock, and always take multiple locks in the same
  order.
- Lock poisoning: `lock()` returns `Err` if a thread panicked while holding the lock. Either
  propagate it as a fatal error or recover deliberately with `into_inner()`. Never ignore it
  silently.
- Prefer passing ownership through channels (`std::sync::mpsc`, `tokio::sync::mpsc`) over sharing
  state when work flows one way.
- Use bounded channels so a slow consumer slows the producer instead of growing memory.
- Atomics only for simple counters and flags, or with a written argument for each `Ordering`.
  When unsure, use a `Mutex`.
- Lazily built shared values: `std::sync::LazyLock` / `OnceLock`.
- Avoid reference cycles with `Rc`/`Arc`; use `Weak` for back-references (ANSSI MEM-MUT-REC-RC,
  LANG-DROP-NO-CYCLE).
- CPU-parallel data processing: `rayon` instead of hand-made thread pools. *(profile choice)*
- Test lock-free code with `loom`, and run concurrency-heavy tests under Miri where possible.

Sources: https://doc.rust-lang.org/book/ch16-00-concurrency.html,
https://doc.rust-lang.org/std/thread/fn.scope.html,
https://doc.rust-lang.org/std/sync/struct.Mutex.html#poisoning,
https://marabos.nl/atomics/, https://docs.rs/loom,
https://anssi-fr.github.io/rust-guide/ (MEM-MUT-REC-RC, LANG-DROP-NO-CYCLE)
