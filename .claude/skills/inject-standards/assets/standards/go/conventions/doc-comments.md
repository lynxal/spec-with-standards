# Doc Comments

## Rules

- Every exported identifier has a doc comment that starts with its name:
  `// Server accepts device connections ...`.
- Each package has exactly one package comment, `// Package tunnel ...`, in `doc.go` for
  non-trivial packages.
- Say what it does and what the caller must know, not how it's implemented.
- Document the contract that the signature can't express:
  - Concurrency: "Safe for concurrent use" or "Not safe for concurrent use".
  - Ownership: who closes the returned value, whether the caller may keep a slice it passed in.
  - Blocking: whether the call blocks and how it is cancelled (context, Close).
  - Errors: which sentinel errors or error types callers can check for.
- Use doc-comment syntax: `[Type]` / `[pkg.Func]` links, `# Heading`, indented code blocks,
  `-` lists.
- Deprecation: a paragraph starting `Deprecated: use X instead.` For same-module migrations on
  Go 1.26+, add `//go:fix inline` so `go fix` can rewrite callers.
- Add `Example` functions for the main entry points of public packages; they are compiled and
  run as tests.
- Command packages (`cmd/...`) describe the command, flags and usage in the package comment.

```go
// Dial opens a tunnel to the backend at url and blocks until the
// handshake completes or ctx is done.
//
// The returned Tunnel is safe for concurrent use. The caller must call
// [Tunnel.Close] to release the connection.
func Dial(ctx context.Context, url string) (*Tunnel, error)
```

Sources: https://go.dev/doc/comment,
https://google.github.io/styleguide/go/decisions#commentary
