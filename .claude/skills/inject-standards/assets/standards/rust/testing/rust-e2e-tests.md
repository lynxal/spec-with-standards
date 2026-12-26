# End-to-End Tests

E2E tests run the compiled binaries the way users and operators do: real processes, real config
files, real network. No official Rust guide covers this, so the layout below is *(profile choice)*;
the Cargo features it relies on are documented.

## Rules

- Put E2E tests in `tests/e2e_*.rs` and mark them `#[ignore = "e2e"]`. CI runs them after the
  build with `cargo test --test 'e2e_*' -- --ignored`.
- Find the binary through `env!("CARGO_BIN_EXE_<name>")`. Cargo builds the binary and sets this
  variable for integration tests, so there's no separate build step and no hard-coded path.
- Drive processes with `std::process::Command`. `assert_cmd` helps with CLI output assertions.
  *(profile choice)*
- Every spawned process is owned by a guard that kills it on drop, so a failing test doesn't
  leave processes behind.
- Give each test its own temporary directory for config and data, and `127.0.0.1:0` ports where
  the binary supports them.
- Wait for readiness by polling (a health endpoint or a log line), with a timeout.
- On failure, print the child's stdout and stderr in the assertion message.
- Test the paths that only appear end to end: startup with bad config (non-zero exit and a clear
  message), signal handling and graceful shutdown, and restarts.

Sources: https://doc.rust-lang.org/cargo/reference/environment-variables.html#environment-variables-cargo-sets-for-crates,
https://doc.rust-lang.org/std/process/struct.Command.html, https://docs.rs/assert_cmd
