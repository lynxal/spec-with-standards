# Configuration

## Rules

- Precedence: command-line flags > environment variables > config file > built-in defaults.
- Load configuration once, in `main`, into a typed `Config` struct. Pass it (or the relevant
  sub-struct) to constructors. No `os.Getenv` or flag lookups outside the config package.
- Make loading testable: pass args and an env lookup function instead of reading globals:
  `config.Load(args []string, getenv func(string) string) (Config, error)`.
- Validate everything at startup and fail fast, reporting *all* problems at once
  (`errors.Join`), before any server starts.
- Decode strictly so typos fail loudly: `yaml.Decoder.KnownFields(true)`,
  `json.Decoder.DisallowUnknownFields()`.
- Durations are `time.Duration` parsed from strings like `"30s"`; sizes have explicit units.
- Defaults are safe: features that open network access or relax security are off unless
  configured.
- Keep a commented example config in `configs/` that documents every key, its default and its
  unit. CI checks that the example still loads.

## Secrets

- Secrets are not stored in committed config files. Load them from environment variables or
  from a file path setting (`token_file: /etc/app/token`) with `0600` permissions.
- The `Config` type must not print secrets: give secret fields a type that redacts itself in
  `String()` and `LogValue()`.
- Log the effective configuration at startup only after redaction.

Sources: https://google.github.io/styleguide/go/best-practices#program-checks-and-panics,
https://pkg.go.dev/flag, https://12factor.net/config
