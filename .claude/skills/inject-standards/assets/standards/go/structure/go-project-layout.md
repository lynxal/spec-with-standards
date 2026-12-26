# Project Layout

Baseline: Go 1.25+. Follow the official module layout guide. `golang-standards/project-layout`
is a community repo, not a Go team standard — do not cite it as one.

## Rules

- One module per repository unless there is a proven need for more. Module path = repo URL.
- Start flat. Add a directory only when a second binary or a real package boundary appears.
- `cmd/<binary>/main.go` per executable. `main` parses config, wires dependencies and calls
  `run`; it contains no business logic.
- `internal/` is the default home for code. Moving code out of `internal/` later is easy;
  moving it in breaks importers.
- `pkg/` only for code that other modules actually import (client SDK, shared wire types).
- Non-Go files by purpose at the root: `api/` (OpenAPI, .proto), `configs/`, `deployments/`,
  `scripts/`, `docs/`, `migrations/`.
- `testdata/` sits inside the package that uses it (the go tool ignores it).
- Shared test helpers: `internal/testutil` or a `<pkg>test` package (like `net/http/httptest`).
- Never create `util`, `utils`, `common`, `helpers`, `misc`, `base` or `shared` packages.
- Use the `ignore` directive in go.mod (Go 1.25) for directories the go command must skip.

## Typical shape

```
cmd/<binary>/main.go
internal/<domain>/            # business logic, one package per capability
internal/platform/<adapter>/  # db, http server, queue, external clients
pkg/<public>/                 # only if imported by other modules
api/  configs/  deployments/  migrations/  scripts/
```

## main pattern

```go
func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	cfg, err := config.Load(os.Args[1:], os.Getenv)
	if err != nil {
		return fmt.Errorf("load config: %w", err)
	}
	// build dependencies, start servers, block until ctx is done
	return app.New(cfg).Run(ctx)
}
```

`os.Exit` and `log.Fatal` appear only in `main`, never in `run` or below (they skip defers).

Sources: https://go.dev/doc/modules/layout,
https://google.github.io/styleguide/go/best-practices#package-size
