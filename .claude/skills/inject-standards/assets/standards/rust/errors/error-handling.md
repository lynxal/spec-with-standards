# Error Handling

## `Result` vs panic

- Expected failures (bad input, I/O, network, missing records) return `Result`. A panic means a
  bug: a broken invariant the program can't recover from (ANSSI LANG-LIMIT-PANIC).
- Avoid functions that can panic on input you don't control: `unwrap()`, `expect()`, indexing
  `v[i]`, slicing, `/` by zero, `RefCell::borrow_mut` (ANSSI LANG-LIMIT-PANIC-SRC,
  LANG-ARRINDEXING). Use `get()`, `checked_div`, pattern matching, or return an error.
- `unwrap()` is not allowed outside tests (Clippy `unwrap_used`). `expect()` is allowed for true
  invariants, and its message says why the value should be there:
  `.expect("config validated at startup: port is set")`.
- Never panic in `Drop` (ANSSI LANG-DROP-NO-PANIC).

## Libraries: typed errors

```rust
#[derive(Debug, thiserror::Error)]
#[non_exhaustive]
pub enum LoadConfigError {
    #[error("cannot read config file {path}")]
    Read { path: PathBuf, #[source] source: std::io::Error },
    #[error("invalid config")]
    Parse(#[from] toml::de::Error),
    #[error("missing required key `{0}`")]
    Missing(&'static str),
}
```

- Each library exposes its own error type wrapping the errors it can produce (ANSSI
  LANG-ERRWRAP), implemented with `thiserror` *(profile choice)*.
- Error types implement `std::error::Error`, are `Send + Sync + 'static`, and have a `Display`
  message that is lowercase, concise and without trailing punctuation (C-GOOD-ERR).
- Keep the cause in `source()`, not in the message, so it isn't printed twice when the chain is
  shown. *(profile choice)*
- Mark public error enums `#[non_exhaustive]` so adding a variant isn't a breaking change.
- Make variants specific enough to act on (`NotFound`, `Conflict`, `Expired`). Don't expose
  dependency error types in a stable public API unless you accept their versioning.

## Applications: context

- Binaries use `anyhow::Result` and add context at each boundary *(profile choice)*:
  `fs::read(&path).with_context(|| format!("reading {}", path.display()))?`
- Print the whole chain once at the top (`{err:#}` or `{err:?}`), then exit non-zero.
- Handle an error once: either recover, return it (with context), or log it and stop. Don't log
  and also return.
- Match on the cause only through the typed error (`err.downcast_ref::<LoadConfigError>()`),
  never by comparing message strings.

Sources: https://doc.rust-lang.org/book/ch09-00-error-handling.html,
https://doc.rust-lang.org/std/error/trait.Error.html,
https://doc.rust-lang.org/std/option/enum.Option.html#recommended-message-style,
https://rust-lang.github.io/api-guidelines/interoperability.html#c-good-err,
https://anssi-fr.github.io/rust-guide/ (LANG-ERRWRAP, LANG-LIMIT-PANIC, LANG-ARRINDEXING),
https://docs.rs/thiserror, https://docs.rs/anyhow
