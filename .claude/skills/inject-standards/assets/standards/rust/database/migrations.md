# Migrations

Lock-safe DDL patterns (lock_timeout, NOT VALID, CONCURRENTLY) are in the inherited postgres/migrations-and-locking.

Baseline: `sqlx` migrations, embedded in the binary with `sqlx::migrate!()`. *(profile choice)*

## Rules

- Migrations are plain SQL files in `migrations/`, created with `sqlx migrate add <name>`, and
  named by timestamp or sequence.
- Never edit a migration that has run anywhere outside your machine. sqlx stores a checksum of
  each applied migration and refuses to run when an applied file has changed. Fix mistakes with a
  new migration.
- Migrations are forward-only in production. Make destructive changes in steps
  (expand/contract):
  1. Add the new column or table.
  2. Deploy code that writes both and reads the new one.
  3. Backfill.
  4. Remove the old one in a later release.
- Run migrations as an explicit deployment step (a `migrate` subcommand or job), with a role
  that has DDL privileges. The application role doesn't. If the app migrates on startup, only one
  instance may do it at a time (sqlx takes an advisory lock on PostgreSQL).
- Long-running changes avoid locking busy tables: `CREATE INDEX CONCURRENTLY` (in its own
  migration without a transaction), and add `NOT NULL` constraints in steps.
- Integration tests run the real migrations on a fresh database (see testing/integration-tests).
- After adding a migration file without touching Rust code, make sure the binary rebuilds
  (sqlx documents a `build.rs` with `cargo:rerun-if-changed=migrations`).

Sources: https://docs.rs/sqlx/latest/sqlx/macro.migrate.html,
https://docs.rs/sqlx/latest/sqlx/migrate/struct.Migrator.html,
https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY,
https://martinfowler.com/bliki/ParallelChange.html
