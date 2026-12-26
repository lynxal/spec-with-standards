# Dependencies, Features and Editions

## Versions

- Every crate sets `rust-version` (its minimum supported Rust version, MSRV). Cargo recommends
  treating a raise as a minor change, so do it in a minor release, not a patch release.
- With edition 2024 (`resolver = "3"`), Cargo prefers dependency versions compatible with your
  `rust-version`. Don't override that.
- Applications pin their exact toolchain in `rust-toolchain.toml` (see security/rust-supply-chain).
- New crates use edition 2024. Migrate older crates with `cargo fix --edition` and review the
  diff by hand (ANSSI DENV-AUTOFIX).

## Adding and updating

- Declare shared dependencies once in `[workspace.dependencies]` and inherit them with
  `dep.workspace = true`.
- Use plain version requirements (`"1.4"`, meaning `^1.4`). Don't use `*`, and pin exact versions
  (`"=1.4.2"`) only with a comment explaining why.
- Turn off default features you don't need (`default-features = false`).
- Update regularly. Run `cargo update` for compatible updates, and do major version bumps one
  dependency per pull request, after reading its changelog.
- Temporary `[patch]` entries and git dependencies need a linked issue and a removal plan, and
  never ship in a release (see security/rust-supply-chain).

## Features

- Features are additive. Enabling one may add API or capability, but must never remove API or
  break another feature, because Cargo unifies features across the dependency graph.
- Avoid mutually exclusive features. If you can't, fail with a clear `compile_error!`.
- Feature names describe the capability (`tls`, `json`), with no `use-` or `with-` prefix.
- Optional dependencies are enabled through named features (`json = ["dep:serde_json"]`), so
  dependency names don't become accidental features.
- CI tests the default features, `--all-features`, and `--no-default-features` for libraries.

Sources: https://doc.rust-lang.org/cargo/reference/rust-version.html,
https://doc.rust-lang.org/cargo/reference/semver.html#env-new-rust,
https://doc.rust-lang.org/edition-guide/rust-2024/cargo-resolver.html,
https://doc.rust-lang.org/cargo/reference/specifying-dependencies.html,
https://doc.rust-lang.org/cargo/reference/features.html,
https://doc.rust-lang.org/cargo/reference/workspaces.html#the-dependencies-table,
https://rust-lang.github.io/api-guidelines/naming.html#c-feature,
https://anssi-fr.github.io/rust-guide/ (DENV-AUTOFIX, LIBS-OUTDATED)
