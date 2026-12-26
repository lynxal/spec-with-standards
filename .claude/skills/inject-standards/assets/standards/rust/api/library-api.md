# Library API Design

Follow the Rust API Guidelines checklist for every published or shared crate.

## Surface

- Keep the public API small. Everything starts private (see structure/modules); each `pub` item
  is a commitment.
- Public types are `Debug` and, where possible, `Send + Sync` (see conventions/traits-and-generics).
- Accept flexible inputs (`impl AsRef<str>`, `impl Into<PathBuf>`, `impl IntoIterator`) where it
  helps callers, and return concrete types.
- Constructors validate, so an invalid value can't exist. Use a builder for types with several
  optional settings (C-BUILDER).
- A function never panics on input the caller is allowed to pass; it returns an error. Document
  any remaining panics under `# Panics`.
- Don't expose a dependency's types in your public API unless you accept that upgrading that
  dependency to a new major version is a breaking change for you (C-STABLE).

## Compatibility (SemVer)

- Follow the Cargo SemVer reference for what counts as a breaking change. Breaking changes
  include removing or renaming public items, adding a public field to a struct with no private
  fields, and adding a variant to an exhaustive enum. Raising the minimum Rust version is a minor
  change (Cargo's recommendation), so it needs at least a minor release.
- Use `#[non_exhaustive]` on public structs and enums that may grow, and on error enums.
- Seal traits that callers shouldn't implement (C-SEALED), so adding methods stays non-breaking.
- CI runs `cargo semver-checks` before every release of a published crate.
- Deprecate before removing: `#[deprecated(since = "...", note = "use X instead")]`, and remove
  only in the next major version.
- Features are additive: enabling a feature never removes API or changes behaviour that other
  crates rely on (see tooling/dependencies-and-features).

Sources: https://rust-lang.github.io/api-guidelines/checklist.html,
https://doc.rust-lang.org/cargo/reference/semver.html,
https://doc.rust-lang.org/reference/attributes/type_system.html#the-non_exhaustive-attribute,
https://github.com/obi1kenobi/cargo-semver-checks
