# Unit Tests

Unit tests run in-process, with no network, database or external processes, and finish in
milliseconds. `go test ./...` with no flags runs only unit tests.

## Tooling

- Standard `testing` package plus `github.com/google/go-cmp/cmp` for comparing structs.
- Don't mix assertion styles in one repo. If a project already uses testify, stay consistent.

## Structure

- Table-driven tests with `t.Run` for multiple cases of the same behaviour. Each case has a
  `name`. Loop variables are per-iteration since Go 1.22 — no `tc := tc`.
- Test through the exported API in an external `package foo_test` by default; use internal
  tests only for logic that is hard to reach from outside.
- `t.Parallel()` for independent tests, but not in tests that use `t.Setenv` or `t.Chdir`.
- Use `t.Context()` (canceled when the test ends), `t.TempDir()`, `t.Setenv()`, `t.Chdir()`
  (Go 1.24) and `t.Cleanup()` instead of hand-rolled setup and teardown.
- Helpers call `t.Helper()` first and take `testing.TB` when benchmarks also use them.

## Failure messages

- Format: `Func(input) = got, want want`. Got before want. Include the input.
- Diffs: `if diff := cmp.Diff(want, got); diff != "" { t.Errorf("Parse() mismatch (-want +got):\n%s", diff) }`.
- `t.Error` to keep going and report more; `t.Fatal` only when the rest of the test can't run.
- Never call `t.Fatal`/`t.FailNow` from a goroutine other than the test's own.

## Test doubles

- Hand-written fakes (an in-memory implementation of the consumer's interface) first.
- Generated mocks (`go.uber.org/mock`) only for wide interfaces where fakes are impractical.
- Assert on outcomes (returned values, state of the fake), not on call order, unless the call
  itself is the behaviour.

## Determinism

- No `time.Sleep` to wait for things. Inject a clock, use channels, or `testing/synctest`
  (Go 1.25) for code with timers and goroutines.
- Inject randomness; for crypto randomness use `testing/cryptotest.SetGlobalRandom` (Go 1.26).
- Golden files live in `testdata/` and are refreshed with an `-update` flag.

## CI

- `go test -race -shuffle=on ./...` on every change.
- Coverage is a signal for missing tests, not a target to game.

```go
func TestParseFrame(t *testing.T) {
	tests := []struct {
		name    string
		in      []byte
		want    Frame
		wantErr error
	}{
		{name: "data frame", in: []byte{0x01, 'h', 'i'}, want: Frame{Kind: KindData, Payload: []byte("hi")}},
		{name: "empty input", in: nil, wantErr: ErrShortFrame},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := ParseFrame(tt.in)
			if !errors.Is(err, tt.wantErr) {
				t.Fatalf("ParseFrame(%x) error = %v, want %v", tt.in, err, tt.wantErr)
			}
			if diff := cmp.Diff(tt.want, got); diff != "" {
				t.Errorf("ParseFrame(%x) mismatch (-want +got):\n%s", tt.in, diff)
			}
		})
	}
}
```

Sources: https://go.dev/wiki/TestComments, https://go.dev/wiki/TableDrivenTests,
https://google.github.io/styleguide/go/best-practices#tests, https://go.dev/blog/synctest
