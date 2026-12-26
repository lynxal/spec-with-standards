# Code Style

Formatting is not a style choice: all code is `gofmt`ed and imports are grouped by `goimports`
(standard library, then third party, then this module). CI rejects unformatted code.

## Control flow

- Handle errors and edge cases first and return early; keep the happy path at the left margin.
- No `else` after a `return`, `break` or `continue`.
- Keep functions short enough to read in one screen; extract when a block needs a comment to
  explain *what* it does.

## Types and values

- Make zero values useful. Declare with `var x T` when the zero value is what you want.
- Use `any`, not `interface{}`.
- Use field names in struct literals for types from other packages.
- Pass small structs by value. Use pointers when the callee mutates, the struct is large, or it
  must not be copied (contains a `sync.Mutex`; `go vet` copylocks catches this).
- Durations are `time.Duration`; instants are `time.Time` (store and transmit in UTC).
- Name every magic number as a constant.
- Generics only when the same code is written for several types. Start concrete. Use
  `cmp.Ordered`, the `slices` and `maps` packages, and built-in `min`/`max`/`clear`.
- Go 1.26+: `errors.AsType`, `new(expr)`. Run `go fix ./...` after raising the Go version to
  apply the modernizers.

## Functions

- Accept interfaces, return concrete types.
- More than ~4 parameters, or several optional ones: use a config struct. Functional options
  are for public libraries with many rarely-set options.
- Named results only to document same-typed results or for deferred error handling. No naked
  returns outside tiny functions.
- Don't embed types in exported structs just to forward methods — it exports the embedded
  type's whole method set (e.g. `Lock`/`Unlock` from an embedded `sync.Mutex`).

## Comments

- Comments explain *why*, not *what*. Delete commented-out code.
- `TODO(name or issue):` with an owner or link; no bare TODOs.

Sources: https://go.dev/doc/effective_go, https://google.github.io/styleguide/go/decisions,
https://github.com/uber-go/guide/blob/master/style.md
