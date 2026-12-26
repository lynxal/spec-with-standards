# Integration Tests

Integration tests use the crate only through its public API, together with real dependencies
(database, broker, filesystem).

## Layout

- Put them in `tests/`. Each file there is a separate crate and only sees the public API.
- Shared helpers go in `tests/common/mod.rs` (not `tests/common.rs`, which Cargo would run as a
  test crate).
- Binary crates keep their logic in `lib.rs` so integration tests can call it.

## Real dependencies

- Start real services in containers with the `testcontainers` crate. *(profile choice)* Don't
  mock the database in integration tests.
- Tests that need Docker or network are marked `#[ignore = "needs docker"]`. CI runs them in a
  separate step with `cargo test -- --ignored`. A plain `cargo test` stays fast and offline.
- Each test owns its state: its own database or schema, unique names, cleanup on drop. Tests
  must pass in any order and in parallel.
- Bind servers to `127.0.0.1:0` and read the actual port back. Never use fixed ports.
- Wrap every wait in a timeout (`tokio::time::timeout`). Poll for readiness; never sleep a fixed
  amount and hope.
- Run the real migrations (see database/migrations) before database tests, never a
  hand-maintained test schema.

Sources: https://doc.rust-lang.org/book/ch11-03-test-organization.html,
https://doc.rust-lang.org/cargo/reference/cargo-targets.html#integration-tests,
https://doc.rust-lang.org/rustc/tests/index.html#--ignored,
https://docs.rs/testcontainers
