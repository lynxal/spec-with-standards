# Go Package APIs

How exported Go identifiers are designed and evolved, whether used inside the module or by
other modules.

## Design

- Small surface. Unexported by default; export only what has a caller today.
- Accept interfaces, return concrete types (pointer to struct for stateful types).
- Constructor `New(...)` (or `NewX` if the package has several) validates input and returns
  `(T, error)` instead of panicking.
- Optional settings: a `Config`/`Options` struct whose zero values mean "use the default".
  Functional options only for public libraries with many rarely-set options.
- Anything that blocks or does I/O takes `ctx` first.
- Types that hold resources have `Close() error` (or `Shutdown(ctx) error`), and it's safe to
  call more than once.
- Document ownership: who closes what, whether passed-in slices/maps are retained or copied.
- Don't return channels or start goroutines in APIs unless streaming is the point; prefer
  iterators (`iter.Seq`) or callbacks for sequences.
- Errors returned by exported functions are part of the API: document the sentinels and types.
- No package-level configuration or mutable globals in library packages.

## Compatibility

- Within a major version, only additive changes: new functions, new methods on concrete types,
  new fields in structs.
- Never add a method to an exported interface that others implement — it breaks them. Add a
  new interface and check for it with a type assertion.
- Don't change a function's signature; add a new function (`Query` → `QueryContext`).
- Breaking changes require a new major version: module path ends in `/v2`.
- Mark replaced APIs `// Deprecated: use X.` and keep them working for the major version. Add
  `//go:fix inline` (Go 1.26+) where `go fix` can migrate callers automatically.
- Tag releases with semantic versions (`vMAJOR.MINOR.PATCH`).

Sources: https://go.dev/blog/module-compatibility, https://go.dev/doc/modules/version-numbers,
https://go.dev/doc/modules/major-version, https://google.github.io/styleguide/go/best-practices
