# Documentation

## Rules

- Every public item has a `///` doc comment. Library crates enable `missing_docs = "warn"`.
- Start with a one-line summary sentence; rustdoc uses it in lists and search.
- Crate and module docs (`//!`) explain what the crate or module is for and how to start.
- Use these sections, with these exact headings, whenever they apply (API Guidelines C-FAILURE):
  - `# Errors`: when the function returns `Err` (Clippy `missing_errors_doc`).
  - `# Panics`: every way the function can panic (Clippy `missing_panics_doc`).
  - `# Safety`: required on every `unsafe fn` and `unsafe trait`; the conditions the caller must
    uphold (Clippy `missing_safety_doc`).
  - `# Examples`: at least one for each important public item (C-EXAMPLE).
- Examples are doc tests: they compile and run under `cargo test`. Use `?` in examples, not
  `unwrap()` (C-QUESTION-MARK). Hide setup lines with `# `.
- Link to other items with intra-doc links (`[`Session::close`]`). CI builds docs with
  `RUSTDOCFLAGS="-D warnings"` so broken links fail.
- Document concurrency and ownership behaviour that the types don't show: whether a type is safe
  to share, whether a method blocks, and whether it is cancel-safe in `select!`.
- Comments inside function bodies explain *why*, not *what*.
- `#[deprecated(since = "1.4.0", note = "use `connect_with` instead")]` names the replacement.

```rust
/// Parses a signed session token.
///
/// # Errors
///
/// Returns [`ParseTokenError::Expired`] if the token's expiry is in the past and
/// [`ParseTokenError::BadSignature`] if the signature doesn't match.
///
/// # Examples
///
/// ```
/// # fn main() -> Result<(), Box<dyn std::error::Error>> {
/// let token = mylib::parse_token("eyJ...")?;
/// # Ok(()) }
/// ```
pub fn parse_token(s: &str) -> Result<Token, ParseTokenError> { /* ... */ }
```

Sources: https://doc.rust-lang.org/rustdoc/how-to-write-documentation.html,
https://rust-lang.github.io/api-guidelines/documentation.html,
https://github.com/rust-lang/rfcs/blob/master/text/1574-more-api-documentation-conventions.md,
https://doc.rust-lang.org/rustdoc/write-documentation/linking-to-items-by-name.html
