# Supply Chain

## Toolchain

- Use the stable toolchain for production code (ANSSI DENV-STABLE). Nightly is allowed only for
  tools (Miri, cargo-fuzz), never to build shipped code.
- Applications pin the toolchain in `rust-toolchain.toml` (`channel = "1.99"`, plus `components`)
  so every machine and CI builds with the same compiler.
- Don't change compiler-related environment variables (`RUSTFLAGS`, `RUSTC`, `RUSTC_WRAPPER`) in
  ad-hoc ways when running Cargo. Put required settings in committed config (ANSSI
  DENV-CARGO-ENVVARS).

## Lockfile

- Commit `Cargo.lock` in every repository, libraries included (ANSSI DENV-CARGO-LOCK; Cargo's
  default).
- CI builds and tests with `--locked`, so a stale lockfile fails instead of changing silently.

## Vetting and auditing

- Every new direct dependency is justified in the pull request: its maintenance, download
  count, `unsafe` usage, transitive dependencies and license (ANSSI LIBS-VETTING-DIRECT). Prefer
  the standard library, then widely used crates.
- Transitive dependencies are reviewed too, at least through `cargo deny` policy (ANSSI
  LIBS-VETTING-TRANSITIVE). `cargo vet` adds recorded audits for high-assurance projects.
- CI runs `cargo deny check` (RustSec advisories, licenses, banned crates, allowed sources) on
  every pull request, and on a daily schedule for new advisories (ANSSI LIBS-AUDIT). `cargo audit`
  is an acceptable alternative for advisories.
- Check for outdated dependencies regularly and update them (ANSSI LIBS-OUTDATED; see
  tooling/dependencies-and-features).
- Build scripts (`build.rs`) and procedural macros run arbitrary code at build time. Treat
  crates that have them with extra care, and keep your own build scripts minimal.
- Releases don't depend on git or path dependencies; only on registry versions.

## Builds and publishing

- Release binaries are built in CI from a tagged commit with `--locked`.
- Embed dependency information with `cargo auditable build`, so `cargo audit bin` can check
  shipped binaries later. *(profile choice)*
- Publish to crates.io with Trusted Publishing from CI instead of long-lived API tokens.

Sources: https://anssi-fr.github.io/rust-guide/ (DENV-STABLE, DENV-CARGO-ENVVARS,
DENV-CARGO-LOCK, LIBS-VETTING-DIRECT, LIBS-VETTING-TRANSITIVE, LIBS-AUDIT, LIBS-OUTDATED),
https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control,
https://rust-lang.github.io/rustup/overrides.html#the-toolchain-file,
https://doc.rust-lang.org/cargo/reference/build-scripts.html, https://rustsec.org/,
https://embarkstudios.github.io/cargo-deny/checks/index.html,
https://mozilla.github.io/cargo-vet/, https://github.com/rust-secure-code/cargo-auditable,
https://blog.rust-lang.org/2025/07/11/crates-io-development-update-2025-07/
