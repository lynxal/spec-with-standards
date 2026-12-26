# Fuzzing and Benchmarks

## Fuzzing

- Every function that parses untrusted input gets a fuzz test: wire frames, tokens, config
  files, URLs, file formats.
- Seed with real examples (`f.Add`) and keep interesting inputs in `testdata/fuzz/FuzzXxx/`.
- Check properties that must always hold: no panic, round-trip (`decode(encode(x)) == x`),
  output limits respected, errors rather than partial results.
- CI runs each fuzz target briefly (`go test -run=^$ -fuzz=^FuzzXxx$ -fuzztime=30s ./pkg`).
  Longer runs happen on a schedule.
- A crash found by the fuzzer is committed to `testdata/fuzz` so it runs as a regression test
  in every normal `go test`.

```go
func FuzzParseToken(f *testing.F) {
	f.Add("eyJzdWIiOiJkZXYifQ.c2ln")
	f.Add("")
	f.Fuzz(func(t *testing.T, s string) {
		tok, err := ParseToken(s)
		if err != nil {
			return
		}
		if again, err := ParseToken(tok.String()); err != nil || again.String() != tok.String() {
			t.Fatalf("round trip failed for %q", s)
		}
	})
}
```

## Benchmarks

- Write a benchmark before optimizing, and keep it next to the code it measures.
- Use `for b.Loop() { ... }` (Go 1.24+); setup before the loop is excluded automatically.
- `b.ReportAllocs()` for anything on a hot path.
- Compare with `benchstat`: run old and new with `-count=10` and only trust differences that
  benchstat reports as significant.
- Delete benchmarks that nobody runs or maintains.

```go
func BenchmarkEncodeFrame(b *testing.B) {
	payload := bytes.Repeat([]byte("x"), 4096)
	b.ReportAllocs()
	for b.Loop() {
		EncodeFrame(KindData, payload)
	}
}
```

Sources: https://go.dev/doc/security/fuzz/, https://pkg.go.dev/testing#B.Loop,
https://pkg.go.dev/golang.org/x/perf/cmd/benchstat
