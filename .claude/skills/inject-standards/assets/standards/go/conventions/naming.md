# Naming

## Rules

- MixedCaps everywhere. No underscores, except in test function names and generated code.
- Initialisms keep one case: `ID`, `URL`, `HTTP`, `JSON` → `userID`, `ServeHTTP`, `parseURL`.
- Name length matches scope: `i`, `r`, `w` in a few lines; descriptive names for wider scope
  and for exported identifiers.
- Don't repeat the package name: `http.Server`, not `http.HTTPServer`; `user.New`, not
  `user.NewUser` (unless the package has several constructors).
- No `Get` prefix on getters: `Owner()`, `SetOwner()`. Use `Get` only where the concept is a
  real "get" (HTTP GET). Prefer `Fetch`, `Lookup`, `Find` for operations that do I/O.
- Receivers: one or two letters derived from the type (`s *Server`), the same on every method.
  Never `this` or `self`.
- Interfaces: single-method interfaces take the method name + `er` (`Reader`, `Closer`). No `I`
  prefix and no `Interface` suffix.
- Constants are MixedCaps (`MaxRetries`), never `ALL_CAPS`.
- Enums: a named type, with the zero value meaning "unknown/invalid":

```go
type State int

const (
	StateUnknown State = iota
	StateActive
	StateClosed
)
```

- Errors: sentinel values `ErrNotFound`; error types `NotFoundError`. Error strings are
  lowercase with no trailing punctuation.
- Booleans read as questions: `isClosed`, `hasToken`, `allowRetry`.
- Units in the type, not the name: `timeout time.Duration`. If an integer is unavoidable,
  name the unit (`timeoutSec`, `sizeBytes`).
- Files: lowercase. Avoid accidental build-constraint suffixes (`_test`, `_linux`, `_arm64`).
- Tests: `TestFunc`, `TestType_Method`; subtest names are short readable phrases.

Sources: https://google.github.io/styleguide/go/decisions#naming,
https://go.dev/wiki/CodeReviewComments, https://go.dev/doc/effective_go#names
