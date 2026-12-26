# Package Design

## Rules

- A package is named for what it provides (`auth`, `tunnel`, `billing`), not what it contains
  (`models`, `types`, `interfaces`).
- Group by capability, not by technical layer. A `user` package holds the user service, its
  domain types and the interfaces it needs.
- Dependencies point inward: transport (HTTP, gRPC, CLI) → domain → interfaces. Domain packages
  never import transport or database driver packages.
- No import cycles. Break them by moving the shared type to the lower package or by defining a
  small interface in the consumer.
- Keep the exported surface small. Unexported is the default; export only what another package
  needs today.
- One package per directory; the package name matches the directory name.
- Name files by content (`server.go`, `token.go`), and keep a type with its methods in one file.
- Put the package comment in `doc.go` when the package is non-trivial.

## Package-level state

- No mutable package-level variables. Loggers, DB handles, clients and config are passed in
  through constructors.
- Allowed at package level: constants, sentinel errors, compiled regexps, lookup tables that
  are never written after init.
- Avoid `init()`. If used, it must be deterministic, fast, and must not do I/O, read env vars or
  start goroutines.

## When to split a package

- Split when two parts change for different reasons or have different dependencies.
- Don't split just to make files shorter. Very small packages that always change together
  should be merged.

Sources: https://google.github.io/styleguide/go/best-practices#package-size,
https://go.dev/blog/package-names, https://go.dev/doc/effective_go#package-names
