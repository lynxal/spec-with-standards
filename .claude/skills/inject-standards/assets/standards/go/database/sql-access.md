# SQL Access

Schema design, data types, SQL style and database security are in the inherited postgres/ standards.

## Setup

- Pick one access layer per project and record it in the tech stack: `database/sql` with a
  driver, or a database-specific native driver (e.g. `pgx` for PostgreSQL). Prefer plain SQL —
  hand-written, or type-safe code generated from SQL by `sqlc`. Avoid ORMs unless the project
  explicitly chooses one.
- Import drivers only in the wiring code (`main` / `internal/app`), never in domain packages.
- Open one `*sql.DB` per database at startup and inject it. It's a connection pool — never open
  one per request.
- Configure the pool explicitly: `SetMaxOpenConns`, `SetMaxIdleConns`, `SetConnMaxLifetime`,
  `SetConnMaxIdleTime`. Call `PingContext` with a timeout at startup and fail fast.
- Connect with a least-privileged user. Migrations use a separate user with DDL rights.

## Queries

- Always the `Context` variants (`QueryContext`, `ExecContext`, `QueryRowContext`), with a
  deadline on ctx.
- Values go through placeholders (`$1` / `?`) only. Never build SQL with `fmt.Sprintf` or `+`
  using values. Table or column names that vary come from a fixed allowlist of constants.
- List columns explicitly. No `SELECT *` with positional `Scan`.
- `defer rows.Close()` right after a successful query, and check `rows.Err()` after the loop.
- NULLable columns scan into `sql.Null[T]` (Go 1.22) or pointers.
- Unbounded result sets are a bug: paginate (keyset pagination for large tables) or `LIMIT`.

```go
func (s *Store) DeviceByID(ctx context.Context, id string) (Device, error) {
	const q = `SELECT id, name, last_seen FROM devices WHERE id = $1`
	var d Device
	err := s.db.QueryRowContext(ctx, q, id).Scan(&d.ID, &d.Name, &d.LastSeen)
	if errors.Is(err, sql.ErrNoRows) {
		return Device{}, ErrNotFound
	}
	if err != nil {
		return Device{}, fmt.Errorf("query device %s: %w", id, err)
	}
	return d, nil
}
```

## Store packages

- One store/repository type per aggregate, in `internal/platform/<db>` or the domain's own
  `store` subpackage, behind an interface defined by the consumer.
- Stores return domain types and domain errors (`ErrNotFound`, `ErrConflict`); driver errors
  don't leak upward except wrapped as the cause.
- Translate unique-constraint violations into `ErrConflict`/`ErrAlreadyExists` at the store.
- Don't log query arguments that may contain personal data or secrets.

Sources: https://go.dev/doc/database/, https://go.dev/doc/database/sql-injection,
https://go.dev/doc/database/manage-connections, https://go.dev/doc/database/querying,
https://pkg.go.dev/database/sql
