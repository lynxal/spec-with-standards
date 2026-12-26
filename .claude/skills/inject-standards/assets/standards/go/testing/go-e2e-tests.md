# End-to-End Tests

E2E tests build the real binaries, run them as separate processes, and talk to them only
through their public interfaces (HTTP, gRPC, CLI, wire protocol). No access to internals.

There is no official Go guide for E2E tests; these rules are this profile's decisions.

## Rules

- Location: `test/e2e/` with the build tag `//go:build e2e`; run with `make test-e2e`.
- Build binaries once in `TestMain` into a temp dir (`go build -race -cover -o ...`), and pass
  their paths to the tests.
- Start each process with explicit flags (ports, config file, data dir in `t.TempDir()`); never
  rely on the developer's environment or default ports.
- Readiness: poll a health endpoint or a log line with a deadline. No fixed sleeps.
- Stop processes in `t.Cleanup`: send SIGTERM, wait with a timeout, then SIGKILL. A test must
  never leave orphaned processes.
- Capture stdout/stderr of every process. On failure, keep them as artifacts
  (`t.ArtifactDir()` on Go 1.26+, otherwise a directory CI uploads).
- CLI tools: use `github.com/rogpeppe/go-internal/testscript` (the approach the Go project uses
  for `cmd/go`) for script-style tests.
- Keep the suite small: cover the critical user journeys and the security-relevant flows
  (authentication, authorization, rejection paths). Detail belongs in unit tests.
- E2E tests are deterministic or they are deleted. A flaky test is fixed or quarantined with an
  issue link the same day.

## Example skeleton

```go
//go:build e2e

var serverBin string

func TestMain(m *testing.M) {
	dir, err := os.MkdirTemp("", "e2e-bin")
	if err != nil {
		log.Fatal(err)
	}
	serverBin = filepath.Join(dir, "server")
	if out, err := exec.Command("go", "build", "-race", "-o", serverBin, "../../cmd/server").CombinedOutput(); err != nil {
		log.Fatalf("build server: %v\n%s", err, out)
	}
	code := m.Run()
	os.RemoveAll(dir)
	os.Exit(code)
}
```

Sources: https://pkg.go.dev/github.com/rogpeppe/go-internal/testscript,
https://go.dev/doc/build-cover, https://pkg.go.dev/testing#T.ArtifactDir
