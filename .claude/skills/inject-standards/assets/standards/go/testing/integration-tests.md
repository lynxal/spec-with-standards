# Integration Tests

Integration tests exercise one service against real dependencies: a real database, real network
sockets, the real filesystem, a real message broker.

## Rules

- Gate them with a build tag so plain `go test ./...` stays fast:

```go
//go:build integration
```

  Run with `go test -tags=integration -race ./...` (a `make test-integration` target).
- Real dependencies come from containers started by the test (`testcontainers-go`) or by a
  compose file that CI brings up. Never point tests at a shared dev or staging environment.
- Each test gets its own isolated state: a fresh database or schema, a unique bucket or topic
  name. Tests must pass in any order and in parallel.
- Clean up with `t.Cleanup`, not `defer`, so helpers can register teardown.
- Network: listen on `127.0.0.1:0` and read back the chosen port. Use `httptest.NewServer` for
  fake upstream HTTP services.
- Every blocking call has a deadline from `t.Context()` plus a timeout; set
  `go test -timeout` so a hang fails CI instead of stalling it.
- Wait for readiness by polling with a deadline, never with a fixed sleep.
- Run migrations in test setup exactly as production does.
- Measure coverage of integration runs with `go build -cover` / `go test -cover` and
  `GOCOVERDIR` when binaries are involved.

## Example skeleton

```go
//go:build integration

func TestStore_CreateAndGet(t *testing.T) {
	db := testutil.NewPostgres(t) // starts or reuses a container, creates a fresh schema, registers cleanup
	store := postgres.NewStore(db)

	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	defer cancel()

	if err := store.Create(ctx, dev); err != nil {
		t.Fatalf("Create() error = %v", err)
	}
	got, err := store.Get(ctx, dev.ID)
	...
}
```

## CI

- Run on every pull request when the suite is under ~5 minutes; otherwise as a required
  separate job.

Sources: https://golang.testcontainers.org/, https://go.dev/doc/build-cover,
https://pkg.go.dev/net/http/httptest, https://go.dev/wiki/TestComments
