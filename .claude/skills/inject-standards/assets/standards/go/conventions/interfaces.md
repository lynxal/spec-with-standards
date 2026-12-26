# Interfaces and Dependency Injection

## Rules

- Define interfaces in the package that *uses* them, not the package that implements them.
- Keep them small: only the methods the consumer calls. One to three methods is normal.
- Producers return concrete types. Don't export an interface next to its only implementation
  "for mocking" — the consumer defines what it needs.
- Introduce an interface at real boundaries: I/O (network, disk, database), time, randomness,
  external services. Don't wrap pure in-process logic in interfaces.
- Inject dependencies through constructors; no service locators, no package-level registries.
  Wire everything by hand in `main` (or `internal/app`). Use a DI generator only when manual
  wiring becomes genuinely large.
- Constructors validate their inputs and return an error rather than a half-built value.
- Check that a type satisfies an interface at compile time when it matters:

```go
var _ io.ReadWriteCloser = (*Conn)(nil)
```

## Example

```go
// package session — the consumer defines what it needs.
type TokenValidator interface {
	Validate(ctx context.Context, token string) (Claims, error)
}

type Service struct {
	tokens TokenValidator
	clock  func() time.Time
	log    *slog.Logger
}

func NewService(tokens TokenValidator, log *slog.Logger) *Service {
	return &Service{tokens: tokens, clock: time.Now, log: log}
}
```

## Avoid

- Interfaces with a dozen methods spanning unrelated concerns.
- Type switches on interfaces to recover concrete types in business logic.
- Returning interfaces from constructors (it hides methods and blocks future additions).

Sources: https://go.dev/wiki/CodeReviewComments#interfaces,
https://google.github.io/styleguide/go/best-practices#interfaces
