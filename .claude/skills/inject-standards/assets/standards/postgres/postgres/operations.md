# Connections and Operations

## Connections

- Each PostgreSQL connection is a server process with real memory cost. Size client pools so
  that the sum across all instances stays well below `max_connections`, leaving room for admin
  and migration connections.
- With many application instances or serverless clients, put PgBouncer (transaction pooling) in
  front of the database. In transaction pooling mode, don't rely on session state (`SET`,
  session advisory locks, `LISTEN`) across transactions. *(profile choice of pooler)*
- Name connections with `application_name`, so `pg_stat_activity` shows which service holds a
  connection.

## Versions and upgrades

- Run a supported major version (each is supported for 5 years), and apply minor releases
  promptly; they contain security and data-corruption fixes.
- Plan major upgrades (`pg_upgrade`, or logical replication for near-zero downtime) before the
  current version's end-of-life date. Test the application against the new version in CI first.

## Backups and recovery

- Use continuous archiving with point-in-time recovery (WAL archiving plus base backups, for
  example with pgBackRest or a managed service). `pg_dump` alone is a logical export, not a full
  recovery strategy. *(profile choice of tool)*
- Test restores regularly, and measure the time a restore takes against the recovery time
  objective. An untested backup doesn't count.
- Enable data checksums (the default for new clusters since PostgreSQL 18).

## Monitoring

- Monitor at least:
  - connections used vs. `max_connections`
  - long-running and idle-in-transaction sessions (`pg_stat_activity`)
  - replication lag
  - transaction ID age (wraparound risk)
  - table and index bloat
  - checkpoint and WAL volume
  - disk space
  - the top queries from `pg_stat_statements`
- Alert on transaction ID age long before the wraparound limit, and on sessions idle in a
  transaction.

## Tests

- Integration tests run against the same PostgreSQL major version as production, in a container,
  with the real migrations applied (see each language profile's testing/integration-tests).

Sources: https://www.postgresql.org/docs/current/runtime-config-connection.html,
https://www.postgresql.org/docs/current/monitoring-stats.html, https://www.pgbouncer.org/features.html,
https://www.postgresql.org/support/versioning/, https://www.postgresql.org/docs/current/pgupgrade.html,
https://www.postgresql.org/docs/current/continuous-archiving.html,
https://www.postgresql.org/docs/current/backup.html,
https://www.postgresql.org/docs/current/app-initdb.html,
https://www.postgresql.org/docs/current/routine-vacuuming.html#VACUUM-FOR-WRAPAROUND,
https://pgbackrest.org/
