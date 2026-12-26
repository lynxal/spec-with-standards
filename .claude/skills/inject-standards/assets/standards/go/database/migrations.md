# Schema Migrations

Lock-safe DDL patterns (lock_timeout, NOT VALID, CONCURRENTLY) are in the inherited postgres/migrations-and-locking.

There is no official Go migration standard. Pick one tool per project (`goose` or
`golang-migrate`) and record it in the tech stack.

## Rules

- Versioned SQL files in `migrations/`, named by sequence or timestamp, embedded into the
  binary with `embed.FS`.
- Never edit a migration that has run anywhere shared. Fix forward with a new migration.
- Production migrations are forward-only. Down migrations, if written, are for local
  development.
- Every migration is backward compatible with the code currently running (expand, then
  contract):
  1. Add the new column/table (nullable or with a default).
  2. Deploy code that writes both and reads either.
  3. Backfill in batches.
  4. Add constraints, switch reads, then drop the old column in a later release.
- Run migrations as an explicit step (`cmd/migrate` or a `migrate` subcommand) using the
  migration DB user — not automatically on every app start when several instances run.
  If an app does migrate on start, the tool must take a database lock.
- Large tables: create indexes without blocking writes (`CREATE INDEX CONCURRENTLY` in
  PostgreSQL) and backfill in small batches.
- Each migration runs in a transaction when the database supports transactional DDL.
- Integration tests apply all migrations to an empty database, so a broken migration fails CI.

Sources: https://pkg.go.dev/embed, https://github.com/pressly/goose,
https://github.com/golang-migrate/migrate
