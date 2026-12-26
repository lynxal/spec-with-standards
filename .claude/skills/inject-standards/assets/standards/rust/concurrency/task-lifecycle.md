# Task Lifecycle and Shutdown

Every spawned task has an owner that knows how to stop it and waits for it to finish.

## Rules

- No fire-and-forget `tokio::spawn`. Keep the `JoinHandle`, or spawn into a `JoinSet` or a
  `TaskTracker`.
- Groups of related tasks go in a `JoinSet`. Dropping the set aborts its tasks, so they can't
  outlive their owner.
- A task that panics surfaces as a `JoinError` when joined. Check `is_panic()` and treat it as a
  bug: log it and shut down or restart that component deliberately.
- Shutdown uses `tokio_util::sync::CancellationToken`. Pass a child token
  (`token.child_token()`) to each component, and have long-running loops `select!` on
  `token.cancelled()`.
- Wait for shutdown with `TaskTracker`: `tracker.close()` then `tracker.wait().await`, with an
  overall deadline after which the process exits anyway.
- Handle `SIGTERM` and Ctrl-C in `main` only (`tokio::signal`), and turn them into a token
  cancellation.

```rust
async fn run(cfg: Config) -> anyhow::Result<()> {
    let token = CancellationToken::new();
    let tracker = TaskTracker::new();

    tracker.spawn(server::run(cfg.server, token.child_token()));
    tracker.spawn(reporter::run(cfg.reporter, token.child_token()));

    shutdown_signal().await;
    token.cancel();
    tracker.close();
    if tokio::time::timeout(cfg.shutdown_grace, tracker.wait()).await.is_err() {
        tracing::warn!("shutdown grace period expired; exiting with tasks still running");
    }
    Ok(())
}

async fn shutdown_signal() {
    let ctrl_c = tokio::signal::ctrl_c();
    let mut term = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
        .expect("installing a SIGTERM handler should not fail");
    tokio::select! {
        _ = ctrl_c => {},
        _ = term.recv() => {},
    }
}
```

- A component's run function returns `Ok(())` when stopped by its token, and `Err` only for real
  failures.
- Tests check that components stop when their token is cancelled, within a timeout.

Sources: https://tokio.rs/tokio/topics/shutdown,
https://docs.rs/tokio/latest/tokio/task/struct.JoinSet.html,
https://docs.rs/tokio/latest/tokio/task/struct.JoinError.html,
https://docs.rs/tokio-util/latest/tokio_util/sync/struct.CancellationToken.html,
https://docs.rs/tokio-util/latest/tokio_util/task/task_tracker/struct.TaskTracker.html,
https://docs.rs/tokio/latest/tokio/signal/index.html
