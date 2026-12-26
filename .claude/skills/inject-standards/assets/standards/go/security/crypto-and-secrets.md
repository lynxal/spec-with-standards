# Cryptography and Secrets

## Randomness

- `crypto/rand` for anything security-related: tokens, keys, nonces, session IDs.
  `rand.Text()` (Go 1.24) returns a random string with at least 128 bits of entropy.
- `math/rand/v2` only for non-security uses (jitter, sampling, tests).

## Algorithms

- Never write your own cryptography. Use the standard library `crypto/...` and
  `golang.org/x/crypto`, at the highest level that fits.
- Symmetric encryption: an AEAD — AES-GCM (`crypto/cipher`) or ChaCha20-Poly1305
  (`x/crypto/chacha20poly1305`) — with a unique nonce per message.
- Signatures: Ed25519. MACs: HMAC-SHA256. Verify with `hmac.Equal`.
- Passwords: Argon2id (`x/crypto/argon2`) or bcrypt. Never a plain or salted fast hash.
- Never MD5 or SHA-1 for anything security-related.
- If FIPS 140-3 is required, use the Go Cryptographic Module (`GODEBUG=fips140=on`, Go 1.24+).

## TLS

- Use `crypto/tls` defaults for cipher suites. `MinVersion: tls.VersionTLS12` at least;
  `tls.VersionTLS13` for internal services.
- Never set `InsecureSkipVerify: true` outside tests. To trust a private CA, set `RootCAs`.
- Prefer mutual TLS for service-to-service traffic.

## Tokens

- Tokens carry an expiry, an audience/purpose and a key ID; validation checks all of them.
- JWT: pin the expected algorithm; reject `none` and algorithm switching.
- Support more than one active key so keys can be rotated without downtime.

## Secrets handling

- Secrets never live in source code, committed config, container images, logs, error messages
  or command-line arguments (visible in `ps`).
- Load secrets from environment variables, files referenced by a `*_FILE` setting, or a secret
  manager. Files are `0600` and owned by the service user.
- Types that hold secrets redact themselves in logs (`slog.LogValuer`) and in `String()`.
- Don't rely on zeroing memory to protect secrets in Go; the GC may have copied them.
  `runtime/secret` (Go 1.26) is experimental.
- Pre-commit or CI secret scanning (for example gitleaks) on every repository.

Sources: https://go.dev/doc/security/best-practices, https://pkg.go.dev/crypto,
https://go.dev/doc/security/fips140,
https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
