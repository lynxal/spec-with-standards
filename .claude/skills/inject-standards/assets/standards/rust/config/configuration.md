# Configuration

## Rules

- Precedence: command-line flags > environment variables > config file > built-in defaults.
- Parse flags with `clap` derive; its `env` feature lets a flag fall back to an environment
  variable (`#[arg(long, env = "APP_LISTEN")]`). *(profile choice)*
- Load configuration once, in `main`, into a typed `Config` struct, and pass it (or the part a
  component needs) to constructors. Code outside the config module never reads `std::env::var`.
- Don't modify the process environment at runtime: `std::env::set_var` is `unsafe` in edition 2024
  because other threads may be reading it.
- Make loading testable: `Config::load(args, env_lookup)` takes its inputs instead of reading
  globals.
- Decode strictly: `#[serde(deny_unknown_fields)]` on every config struct, so a misspelled key is
  an error instead of being silently ignored.
- Validate everything at startup, report all problems at once, and exit non-zero before starting
  any server.
- Durations and sizes carry units in the file (`"30s"`, `"64KiB"`) and are parsed into
  `std::time::Duration` and explicit byte counts.
- Defaults are safe: anything that opens network access or weakens security is off unless
  configured.
- Keep a commented example config in the repository that documents every key, its default and
  its unit. A test loads it so it can't go stale.

## Secrets

- Secrets are never in committed config. Load them from environment variables or from a file
  path setting (`token_file`), into `secrecy::SecretString` (see security/crypto-and-secrets).
- `Config` derives or implements `Debug` without exposing secrets, so the effective
  configuration can be logged at startup.

Sources: https://docs.rs/clap/latest/clap/_derive/index.html,
https://serde.rs/container-attrs.html#deny_unknown_fields,
https://doc.rust-lang.org/edition-guide/rust-2024/newly-unsafe-functions.html,
https://doc.rust-lang.org/std/env/fn.set_var.html, https://12factor.net/config
