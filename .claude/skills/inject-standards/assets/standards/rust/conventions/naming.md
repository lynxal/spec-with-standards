# Naming

Follow the Rust API Guidelines naming rules; rustc and Clippy enforce most of the casing.

## Casing (C-CASE)

| Item | Style |
|---|---|
| crates, modules, functions, methods, locals | `snake_case` |
| types, traits, enum variants | `UpperCamelCase` |
| constants, statics | `SCREAMING_SNAKE_CASE` |
| lifetimes | short lowercase: `'a`, `'de`, `'conn` |
| type parameters | short `UpperCamelCase`, usually one letter: `T`, `K`, `E` |

- Acronyms are one word: `Uuid`, `HttpClient`, `is_tls` — not `UUID`, `HTTPClient`.
- Crate names: no `-rs` or `-rust` suffix. Feature names: no `use-` or `with-` prefix
  (C-FEATURE).

## Methods

- Conversions (C-CONV): `as_` is free and borrowed→borrowed, `to_` is expensive or
  borrowed→owned, `into_` consumes `self`.
- Getters have no `get_` prefix (C-GETTER): `fn name(&self) -> &str`. Use `get` only when there
  is one obvious thing to get (like `Vec::get`).
- Iterators (C-ITER): `iter()`, `iter_mut()`, `into_iter()`; iterator types are named after the
  method (`Iter`, `IntoIter`).
- Constructors: `new`, `with_capacity`-style `with_*`, `from_*`. Use a builder once there are
  several optional settings (C-BUILDER).
- Predicates read as questions: `is_empty`, `has_expired`, `can_retry`.

## Other

- Error types end in `Error` and use verb-object order: `ParseTokenError` (C-WORD-ORDER).
- Don't repeat the module in the item name: `session::Manager`, not `session::SessionManager`
  (Clippy `module_name_repetitions`, pedantic).
- Units belong in names when the type doesn't carry them: `timeout_ms: u64`, or better
  `timeout: Duration`.
- Test functions describe behaviour: `rejects_expired_token`, not `test1`.

Sources: https://rust-lang.github.io/api-guidelines/naming.html,
https://doc.rust-lang.org/style-guide/,
https://anssi-fr.github.io/rust-guide/ (LANG-NAMING)
