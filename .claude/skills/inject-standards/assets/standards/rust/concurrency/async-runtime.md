# Async and the Runtime

Baseline runtime: Tokio. *(profile choice)*

## Runtime

- Applications create one runtime, in `main` (`#[tokio::main]`). Libraries never create or pick
  a runtime and never call `block_on`. They expose `async fn` and let the application choose.
- Never block a runtime thread. A task should reach an `.await` quickly. A Tokio maintainer's rule
  of thumb is no more than 10–100 microseconds between awaits. Move longer work off the runtime:
  - blocking I/O or blocking libraries → `tokio::task::spawn_blocking`
  - long CPU work → `rayon` or a dedicated thread, returning the result over a `oneshot` channel
  - `std::thread::sleep` → `tokio::time::sleep`
- Sync code that must call async code uses a runtime `Handle` it was given, as described in
  Tokio's bridging guide.

## Locks across `.await`

- Use `std::sync::Mutex` for plain data, even in async code; it is cheaper. Never hold its guard
  across an `.await` (Clippy `await_holding_lock`).
- Use `tokio::sync::Mutex` only when the lock must be held across `.await`, typically around an
  I/O resource.

## Cancellation and timeouts

- Dropping a future cancels it at its current `.await`. Code must leave state consistent at every
  await point.
- Every branch in `tokio::select!` that runs in a loop must be cancel-safe; check each method's
  "Cancel safety" doc. If it isn't, create the future once outside the loop and poll it by
  reference.
- Every network and external call has a timeout (`tokio::time::timeout`, or the client's own
  timeout setting).
- Use bounded channels (`mpsc::channel(n)`). Unbounded channels let a fast producer exhaust
  memory.

## Futures

- Very large futures are boxed (`Box::pin`) when moved or spawned (Clippy `large_futures`).
- Spawned futures must be `Send + 'static`. Clone what they need (`Arc`, owned data) into them
  instead of fighting lifetimes.
- `async fn` in traits works for static dispatch. Use the `async-trait` crate or a boxed-future
  return type only when you need `dyn Trait`.

Sources: https://tokio.rs/tokio/tutorial, https://tokio.rs/tokio/topics/bridging,
https://docs.rs/tokio/latest/tokio/task/fn.spawn_blocking.html,
https://docs.rs/tokio/latest/tokio/sync/struct.Mutex.html#which-kind-of-mutex-should-you-use,
https://docs.rs/tokio/latest/tokio/macro.select.html#cancellation-safety,
https://docs.rs/tokio/latest/tokio/task/index.html#what-are-tasks,
https://rust-lang.github.io/async-book/, https://ryhl.io/blog/async-what-is-blocking/
