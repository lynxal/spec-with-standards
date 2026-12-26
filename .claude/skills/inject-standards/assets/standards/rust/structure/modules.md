# Modules and Visibility

## Rules

- Everything is private by default. Widen visibility only as far as needed: `pub(super)`, then
  `pub(crate)`, then `pub`. In binary crates nothing needs to be `pub`; the `unreachable_pub`
  lint finds leftovers.
- Name modules after what they provide (`session`, `token`), not `utils`, `helpers` or `common`.
- Module files use the `foo.rs` + `foo/` form, not `foo/mod.rs`. Clippy's `mod_module_files`
  enforces this. *(profile choice; both forms are valid Rust)* Exception: `tests/common/mod.rs`,
  which the Rust book recommends so Cargo doesn't treat it as a test crate.
- Shape the public API with re-exports (`pub use`) so users don't depend on your internal module
  tree.
- No glob imports (`use foo::*`) except a crate's documented prelude and `use super::*` in test
  modules. Clippy: `wildcard_imports`.
- No mutable global state. Never use `static mut` (references to it are an error by default in
  edition 2024). For lazily built read-only values use `std::sync::LazyLock` / `OnceLock`; pass
  everything else explicitly.
- Keep one type and its impls in one module. Split a module when it has more than one reason to
  change.

Sources: https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html,
https://doc.rust-lang.org/book/ch11-03-test-organization.html,
https://doc.rust-lang.org/reference/visibility-and-privacy.html,
https://doc.rust-lang.org/edition-guide/rust-2024/static-mut-references.html,
https://rust-lang.github.io/rust-clippy/stable/index.html#mod_module_files
