# Indexing and Performance

## Indexes

- Create an index for a measured query pattern, not on every column. Each index slows writes and
  uses memory and disk.
- Index every foreign key's referencing columns (see postgres/schema-design).
- Multicolumn B-tree indexes: equality columns first, then the range or sort column. *(PG 18 can
  "skip scan" a leading column, but don't design indexes around that.)*
- Use partial indexes for hot subsets (`WHERE status = 'online'`), expression indexes for
  computed lookups (`lower(email)`), and `INCLUDE` columns for index-only scans.
- Use GIN for `jsonb` containment, arrays and full-text search, GiST for ranges and geometry, and
  BRIN for very large tables whose physical order follows a column (append-only time series).
- Create indexes on existing tables with `CREATE INDEX CONCURRENTLY` (see
  postgres/migrations-and-locking).
- Remove unused indexes. Check `pg_stat_user_indexes.idx_scan` over a representative period.

## Finding slow queries

- Enable `pg_stat_statements` and review the top queries by total time regularly.
- Read plans with `EXPLAIN (ANALYZE, BUFFERS)` on realistic data. Look for sequential scans on
  big tables, row estimates that are far off, and sorts or hashes spilling to disk.
- Log slow statements (`log_min_duration_statement`) and lock waits (`log_lock_waits = on`).
- Bad row estimates usually mean stale or insufficient statistics. Run `ANALYZE`, raise the
  column's statistics target, or create extended statistics (`CREATE STATISTICS`) for correlated
  columns.

## Maintenance

- Leave autovacuum on. Tune it per table for large, frequently updated tables instead of
  turning it off.
- Watch for bloat and for long-running transactions, which stop vacuum from cleaning up (see
  postgres/transactions-and-concurrency).
- Batch large backfills and deletes (for example 1,000–10,000 rows per transaction) so locks stay
  short and vacuum can keep up. *(profile choice of batch size)*

Sources: https://www.postgresql.org/docs/current/indexes.html,
https://www.postgresql.org/docs/current/indexes-multicolumn.html,
https://www.postgresql.org/docs/current/indexes-partial.html,
https://www.postgresql.org/docs/current/indexes-index-only-scans.html,
https://www.postgresql.org/docs/current/indexes-types.html,
https://www.postgresql.org/docs/current/pgstatstatements.html,
https://www.postgresql.org/docs/current/using-explain.html,
https://www.postgresql.org/docs/current/planner-stats.html,
https://www.postgresql.org/docs/current/routine-vacuuming.html,
https://www.postgresql.org/docs/current/monitoring-stats.html,
https://www.postgresql.org/docs/release/18.0/
