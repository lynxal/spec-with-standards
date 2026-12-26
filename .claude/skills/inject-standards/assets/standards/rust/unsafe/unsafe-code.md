# Unsafe Code

`unsafe` lets you break the compiler's memory-safety guarantees. Undefined behaviour anywhere
voids those guarantees everywhere (ANSSI UNSAFE-NOUB).

## When

- Don't use `unsafe` unless it's needed: FFI, or a measured performance need with no safe
  alternative (ANSSI LANG-UNSAFE).
- Crates with no need for it set `unsafe_code = "forbid"` in `[lints.rust]`. Crates that need
  it use `"deny"`, and the one module that needs it opts in with
  `#[expect(unsafe_code, reason = "...")]`.
- Prefer a well-reviewed crate that wraps the unsafe operation over writing your own.

## How

- Keep unsafe code in a small module that exposes a safe API, so callers can't break the
  invariants it relies on (ANSSI LANG-UNSAFE-ENCP).
- Every `unsafe` block has a `// SAFETY:` comment explaining why each requirement holds
  (Clippy `undocumented_unsafe_blocks`). Keep one unsafe operation per block (Clippy
  `multiple_unsafe_ops_per_block`).
- Every `unsafe fn` and `unsafe trait` has a `# Safety` doc section listing the caller's
  obligations.
- Inside an `unsafe fn`, unsafe operations still need their own `unsafe {}` block
  (`unsafe_op_in_unsafe_fn`, warn by default in edition 2024).
- Edition 2024 rules: `extern` blocks are `unsafe extern "C" { ... }`, attributes such as
  `#[unsafe(no_mangle)]` are marked unsafe, and `std::env::set_var` / `remove_var` are unsafe.
  Don't modify the environment once threads exist.
- `unsafe impl Send` / `Sync` needs a written justification (ANSSI LANG-SYNC-TRAITS).

## Memory

- Don't use `mem::forget` (Clippy `mem_forget`), `Box::leak` or `Vec::leak` outside one-time
  startup (ANSSI MEM-FORGET, MEM-LEAK).
- Use `MaybeUninit` for uninitialized memory, never `mem::uninitialized` or `zeroed` for types
  with invalid zero values (ANSSI MEM-UNINIT).
- Every `into_raw` has exactly one matching `from_raw` (ANSSI MEM-INTOFROMRAWALWAYS).

## FFI

- Generate bindings with `bindgen`/`cbindgen` instead of writing them by hand (ANSSI
  FFI-AUTOMATE). Use `core::ffi` types (`c_int`, `c_char`) at the boundary.
- Check every pointer and value from foreign code before use (ANSSI FFI-CKINRUST, FFI-CK-PTR-VALID).
- Panics must not cross into foreign code. Rust aborts if a panic reaches an `extern "C"`
  function boundary. Catch panics with `std::panic::catch_unwind` in callbacks and return an
  error code instead (ANSSI FFI-NOPANIC).
- Make ownership explicit: whoever allocates frees, through a matching function (ANSSI
  FFI-MEM-OWNER).

## Verification

- Run tests under Miri (`cargo +nightly miri test`) in CI for crates containing unsafe code.
- Fuzz unsafe parsing code (see testing/fuzz-property-bench).

Sources: https://doc.rust-lang.org/nomicon/,
https://doc.rust-lang.org/edition-guide/rust-2024/unsafe-op-in-unsafe-fn.html,
https://doc.rust-lang.org/edition-guide/rust-2024/unsafe-extern.html,
https://doc.rust-lang.org/edition-guide/rust-2024/unsafe-attributes.html,
https://doc.rust-lang.org/edition-guide/rust-2024/newly-unsafe-functions.html,
https://std-dev-guide.rust-lang.org/policy/safety-comments.html, https://github.com/rust-lang/miri,
https://anssi-fr.github.io/rust-guide/ (UNSAFE-NOUB, LANG-UNSAFE, LANG-UNSAFE-ENCP, MEM-*, FFI-*)
