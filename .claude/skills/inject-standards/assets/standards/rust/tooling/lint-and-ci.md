# Linting and CI Gates

Rules that a tool can check are checked by a tool, in CI, on every pull request (ANSSI
DENV-LINTER).

## Required CI steps (in order)

1. `cargo fmt --all --check`
2. `cargo clippy --workspace --all-targets --all-features --locked -- -D warnings`
3. `cargo test --workspace --all-targets --all-features --locked`, then `cargo test --doc --workspace`
4. Integration and E2E tests: `cargo test --workspace -- --ignored` (see testing/)
5. `RUSTDOCFLAGS="-D warnings" cargo doc --workspace --no-deps --all-features`
6. `cargo deny check` (see security/rust-supply-chain)
7. MSRV: `cargo +<rust-version> check --workspace --locked` with the toolchain named in
   `rust-version`
8. Libraries: `cargo semver-checks` before release
9. Build every release target, for example `aarch64-unknown-linux-gnu` and
   `x86_64-unknown-linux-gnu`
10. Crates with `unsafe`: `cargo +nightly miri test`

## Lint baseline (root `Cargo.toml`)

```toml
[workspace.lints.rust]
unsafe_code = "deny"                 # use "forbid" in crates with no unsafe at all
missing_docs = "warn"                # libraries; binaries may set "allow"
unreachable_pub = "warn"
rust_2018_idioms = { level = "warn", priority = -1 }

[workspace.lints.clippy]
# Clippy's default groups (correctness, suspicious, style, complexity, perf) stay on.
allow_attributes = "warn"
allow_attributes_without_reason = "warn"
cast_possible_truncation = "warn"
cast_possible_wrap = "warn"
cast_sign_loss = "warn"
dbg_macro = "warn"
large_futures = "warn"
mem_forget = "warn"
missing_errors_doc = "warn"
missing_panics_doc = "warn"
mod_module_files = "warn"
todo = "warn"
undocumented_unsafe_blocks = "warn"
multiple_unsafe_ops_per_block = "warn"
unwrap_used = "warn"
wildcard_imports = "warn"
```

- Member crates use `[lints] workspace = true`.
- Allow `unwrap` in tests with `allow-unwrap-in-tests = true` in `clippy.toml`.
- Raise the bar per project (for example `indexing_slicing` in parser crates, or `print_stdout` in
  libraries), never lower it silently. Each local exception is
  `#[expect(lint, reason = "...")]`.
- Turning on whole extra groups (`pedantic`, `restriction`) is not required. Pick individual
  lints instead; `restriction` lints contradict each other by design. *(profile choice)*

## Local workflow

- A `Makefile` or `justfile` offers the same steps CI runs: `fmt`, `lint`, `test`,
  `test-integration`, `doc`, `deny`.
- Generated code is never edited by hand.

Sources: https://doc.rust-lang.org/cargo/reference/manifest.html#the-lints-section,
https://doc.rust-lang.org/cargo/reference/workspaces.html#the-lints-table,
https://doc.rust-lang.org/clippy/usage.html, https://doc.rust-lang.org/clippy/configuration.html,
https://rust-lang.github.io/rust-clippy/stable/index.html,
https://doc.rust-lang.org/cargo/reference/rust-version.html,
https://anssi-fr.github.io/rust-guide/ (DENV-LINTER)
