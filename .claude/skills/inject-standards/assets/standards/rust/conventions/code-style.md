# Code Style

## Formatting and lints

- `rustfmt` with default settings is the only formatting style; CI runs `cargo fmt --all --check`.
  Add a `rustfmt.toml` only for settings stable rustfmt supports, and justify each one.
- Clippy runs on every change (see tooling/lint-and-ci). Review every `cargo clippy --fix` or
  `cargo fix` change by hand before committing (ANSSI DENV-AUTOFIX).

## Writing code

- Return early. Use `?` for errors, `let ... else` to unwrap-or-leave, and let chains
  (`if let Some(x) = a && cond`) instead of nested `if let`.
- Take the most general borrowed form in parameters: `&str` not `&String`, `&[T]` not `&Vec<T>`,
  `impl AsRef<Path>` for paths. Clippy: `ptr_arg`.
- Take ownership only when you store or consume the value (C-CALLER-CONTROL). Don't `.clone()`
  to silence the borrow checker before checking whether a borrow works.
- No numeric `as` casts that can lose data. Use `From` for lossless conversions and `TryFrom`
  plus error handling otherwise. Clippy: `cast_possible_truncation`, `cast_sign_loss`,
  `cast_possible_wrap`.
- Use enums instead of `bool` or "magic" integer parameters (C-CUSTOM-TYPE):
  `Compression::Enabled`, not `true`.
- Mark functions whose result must be used with `#[must_use]`, especially builders and pure
  functions.
- Prefer iterator chains when they read clearly; use a `for` loop when it's clearer, or when the
  body has side effects or early exits.
- Prefer `match` over `if` chains on enums, and match exhaustively. Avoid `_ =>` on your own enums
  so new variants cause compile errors.
- Silence a lint with `#[expect(lint_name, reason = "...")]`, not `#[allow]`: `expect` warns
  once the lint stops firing. Clippy: `allow_attributes`, `allow_attributes_without_reason`.

Sources: https://doc.rust-lang.org/style-guide/,
https://rust-lang.github.io/api-guidelines/flexibility.html,
https://rust-lang.github.io/api-guidelines/type-safety.html,
https://doc.rust-lang.org/reference/attributes/diagnostics.html,
https://anssi-fr.github.io/rust-guide/ (DENV-FORMAT, DENV-LINTER, DENV-AUTOFIX)
