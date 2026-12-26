# Rust project checks

- Use the project's Cargo workspace, feature flags, and documented checks. Run the narrowest relevant check first, then the repository's required checks.
- For a Cargo project without documented commands, start with `cargo fmt --check` and `cargo test`, scoped to affected packages when appropriate.
