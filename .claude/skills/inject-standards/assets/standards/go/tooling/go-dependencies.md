# Modules and Dependencies

## go.mod

- The `go` line is the minimum Go version the module supports. Keep it within the supported
  Go releases (the latest two).
- The `toolchain` line names the preferred toolchain; it is a minimum, not an exact pin. Use it
  when the module needs a newer toolchain than its `go` line.
- Commit both `go.mod` and `go.sum`. Run `go mod tidy` before committing; CI checks with
  `go mod tidy -diff`.
- Development tools are `tool` directives (Go 1.24), not `tools.go` files.

## Adding and updating

- Prefer the standard library, then `golang.org/x/...`, then well-maintained third-party
  modules. Every new dependency is justified in the pull request (see security/go-supply-chain).
- Patch updates: regularly (`go get -u=patch ./...`). Minor and major updates: one dependency
  per pull request, after reading its changelog.
- After raising the `go` line, run `go fix ./...` (Go 1.26 modernizers) and review the diff in a
  separate commit.

## Avoid

- Committed `replace` directives pointing to local paths or forks. A temporary fork `replace`
  needs a linked issue and a removal plan.
- Committing `go.work` in single-module repositories; workspaces are a local convenience.
- Vendoring, unless builds must work offline or the build environment requires it.
- Depending on a module's `internal/` or unexported behaviour via reflection or linkname.

## Major versions

- Modules at v2+ carry the major version in the module path (`example.com/mod/v2`). Importers
  move to a new major version deliberately.

Sources: https://go.dev/doc/modules/managing-dependencies, https://go.dev/doc/modules/gomod-ref,
https://go.dev/doc/toolchain, https://go.dev/doc/modules/major-version
