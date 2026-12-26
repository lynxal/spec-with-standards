# Supply Chain Security

## Vulnerabilities

- `govulncheck ./...` runs in CI on every change and on a daily schedule. It only reports
  vulnerabilities in code you actually call, so a finding is a real problem — fix or document
  it before merging.
- Scan release binaries too: `govulncheck -mode=binary ./bin/server`.
- Stay on a supported Go release (the latest two) and apply Go patch releases promptly;
  standard library security fixes ship there.

## Dependencies

- Commit `go.sum`. Never turn off checksum verification (`GOSUMDB=off`, broad `GONOSUMDB`
  patterns) or use `GOINSECURE`; the only exception is private modules listed in `GOPRIVATE`.
- Before adding a dependency, check: is it maintained, what's its license, how many transitive
  dependencies does it pull in, what does its OpenSSF Scorecard / deps.dev page show? Prefer
  the standard library and `golang.org/x/...` when they're close enough.
- Automated update PRs (Dependabot or Renovate), merged only when CI passes.

## Tools

- Pin Go tools with the `tool` directive in go.mod (Go 1.24: `go get -tool <pkg>@<version>`)
  and run them with `go tool <name>`. No `tools.go` blank-import files.
- golangci-lint is the exception: install its released binary at a pinned version (its docs
  advise against `go install` / `go tool`).

## Builds and releases

- Release builds use `-trimpath`, keep VCS stamping (`-buildvcs=true`, the default), and set
  `CGO_ENABLED=0` unless cgo is needed.
- Read the version at runtime from `debug.ReadBuildInfo()` instead of hand-maintained strings.
- Build in CI, not on laptops. Publish checksums; sign artifacts (Sigstore/cosign) when they
  are distributed to devices or customers.
- Generate an SBOM for distributed artifacts when customers or regulations require it.

Sources: https://go.dev/doc/security/vuln/, https://go.dev/doc/security/best-practices,
https://go.dev/doc/modules/managing-dependencies, https://go.dev/doc/go1.24#tools,
https://golangci-lint.run/docs/welcome/install/
