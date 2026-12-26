# Cryptography and Secrets

## Rules

- Never implement cryptographic algorithms or protocols yourself. Use maintained, reviewed
  crates: `rustls` for TLS, and `ring`, `aws-lc-rs` or the RustCrypto crates for primitives.
  *(profile choice of crates)*
- Randomness for keys, tokens and nonces comes from the operating system: `getrandom::fill`, or
  an OS-backed RNG in the `rand` crate. Never use a seeded or non-cryptographic generator for
  security.
- Encryption uses authenticated encryption (AES-GCM or ChaCha20-Poly1305) with unique nonces.
  Signatures: Ed25519. Message authentication: HMAC-SHA-256.
- Passwords are hashed with Argon2id (the `argon2` crate) using OWASP's recommended parameters,
  never with a plain or fast hash.
- Compare MACs, tokens and hashes in constant time (`subtle::ConstantTimeEq`).

## TLS

- Use `rustls`. Its default crypto provider is `aws-lc-rs`; choose one provider per binary.
- Never disable certificate verification. The `dangerous()` configuration APIs are not allowed
  outside tests.
- TLS 1.2 is the minimum; rustls doesn't support older versions.
- Load trust roots from the platform (`rustls-platform-verifier`) or a pinned bundle
  (`webpki-roots`), as the deployment requires.

## Secrets in memory and config

- Hold secrets in `secrecy::SecretString` / `SecretBox`. They don't print in `Debug`, and they
  zero their memory on drop. Expose the value only at the point of use (`expose_secret()`).
- Types containing secrets implement `Debug` by hand, or contain only `secrecy` types.
- Load secrets from environment variables or files referenced in config (`token_file`), never
  from committed config. Files are mode `0o600`.
- Zeroing on drop is a best effort (see security/secure-coding, ANSSI LANG-DROP-SEC). Also keep
  secrets out of logs, error messages and panic messages.
- Validate tokens completely: signature, expiry, issuer and audience, with a small allowed clock
  skew. Reject unknown algorithms.
- Scan the repository for committed secrets in CI (for example `gitleaks`). *(profile choice)*

Sources: https://docs.rs/rustls/latest/rustls/#cryptography-providers,
https://docs.rs/rustls/latest/rustls/client/danger/index.html, https://docs.rs/getrandom,
https://docs.rs/secrecy, https://docs.rs/subtle, https://docs.rs/argon2,
https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html,
https://anssi-fr.github.io/rust-guide/ (LANG-DROP-SEC)
