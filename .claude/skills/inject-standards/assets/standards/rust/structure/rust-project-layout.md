# Project Layout

Baseline: stable Rust, edition 2024. Follow Cargo's standard package layout so tools and people
find things where they expect them.

## Single package

```
Cargo.toml
Cargo.lock          # committed (see security/rust-supply-chain)
rust-toolchain.toml # applications: pins the toolchain
src/
  lib.rs            # all logic lives in the library
  main.rs           # thin: parse config, build, run, map errors to exit code
  bin/<name>.rs     # extra binaries
tests/              # integration tests (each file is its own crate)
benches/            # benchmarks
examples/           # runnable examples (compiled by `cargo test`)
build.rs            # only when needed (see security/rust-supply-chain)
```

## Workspaces

- Use a workspace once there is more than one crate. The root `Cargo.toml` is a virtual manifest;
  crates live under `crates/<name>/`. *(profile choice for the folder name)*
- Share settings from the root: `[workspace.package]` (edition, rust-version, license),
  `[workspace.dependencies]` (one version per dependency) and `[workspace.lints]`. Members opt in
  with `edition.workspace = true`, `serde.workspace = true` and `[lints] workspace = true`.
- A virtual workspace must set `resolver = "3"` in `[workspace]`; the edition does not imply it
  there.
- Split crates along real boundaries (a reusable library, a separately versioned API, compile-time
  isolation), not one crate per folder.

## Binaries: thin `main`

```rust
use std::process::ExitCode;

fn main() -> ExitCode {
    match app::run(std::env::args_os()) {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("error: {err:#}");
            ExitCode::FAILURE
        }
    }
}
```

- `main.rs` only wires things together; logic sits in `lib.rs` so tests can reach it.
- Only `main` decides the exit code. Library code never calls `std::process::exit`.
- Every crate sets `edition = "2024"` and `rust-version` (see tooling/dependencies-and-features).

Sources: https://doc.rust-lang.org/cargo/guide/project-layout.html,
https://doc.rust-lang.org/cargo/reference/workspaces.html,
https://doc.rust-lang.org/edition-guide/rust-2024/cargo-resolver.html,
https://doc.rust-lang.org/book/ch12-03-improving-error-handling-and-modularity.html
