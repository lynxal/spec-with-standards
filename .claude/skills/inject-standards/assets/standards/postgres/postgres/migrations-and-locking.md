# Schema Changes and Locking

Schema changes take locks. An `ACCESS EXCLUSIVE` lock blocks every read and write on the table,
and while it waits in the lock queue it also blocks every query that arrives after it. These
rules keep migrations from causing outages. Tool-level rules (versioning, never editing applied
migrations) are in each language profile's database/migrations.

## Every migration

- Set short timeouts at the start, so a migration that can't get its lock fails quickly instead
  of queueing behind a long query and blocking everyone else *(profile choice of values)*:
  `SET lock_timeout = '5s'; SET statement_timeout = '15min';`
- Retry migrations that fail on `lock_timeout`, rather than raising the timeout.
- One risky change per migration. PostgreSQL runs DDL inside transactions, so a failed
  migration rolls back cleanly, except for statements that can't run in a transaction block.

## Safe patterns

| Change | Safe way |
|---|---|
| Add column | `ADD COLUMN` with no default, or with a non-volatile default. No table rewrite since PG 11. A volatile default (`clock_timestamp()`), a stored generated column or an identity column rewrites the table. |
| Add `NOT NULL` | Add `CHECK (col IS NOT NULL) NOT VALID`, then `VALIDATE CONSTRAINT` in a later migration, then `SET NOT NULL` (which uses the validated check). *(PG 18 also allows `NOT NULL ... NOT VALID` directly.)* |
| Add foreign key or check | Add it `NOT VALID` (brief lock), then run `VALIDATE CONSTRAINT` separately. Validation doesn't block reads or writes. |
| Add index | `CREATE INDEX CONCURRENTLY`, in its own migration outside a transaction block. If it fails, drop the leftover `INVALID` index and retry. |
| Add unique constraint | `CREATE UNIQUE INDEX CONCURRENTLY`, then `ADD CONSTRAINT ... UNIQUE USING INDEX`. |
| Remove index | `DROP INDEX CONCURRENTLY`. |
| Rename or remove a column or table | Expand/contract: add the new one, write both, backfill, switch reads, then drop the old one in a later release. Deployed code must never see a column disappear. |
| Change column type | Usually a rewrite. Add a new column, backfill in batches, and swap using the expand/contract steps. |
| Backfill | In batches, in separate transactions, outside the DDL migration. |

## Never

- Never run long data updates and DDL in the same transaction.
- Never `VACUUM FULL` or `CLUSTER` a live table in a migration; both take an `ACCESS EXCLUSIVE`
  lock for their whole run.
- Never create objects in the `public` schema without deciding who owns them (see
  postgres/security).

```sql
-- migration 1: add the foreign key without scanning existing rows
SET lock_timeout = '5s';
ALTER TABLE device_sessions
    ADD CONSTRAINT device_sessions_operator_id_fkey
    FOREIGN KEY (operator_id) REFERENCES operators (id) NOT VALID;

-- migration 2: check existing rows without blocking writes
ALTER TABLE device_sessions VALIDATE CONSTRAINT device_sessions_operator_id_fkey;
```

Sources: https://www.postgresql.org/docs/current/explicit-locking.html,
https://www.postgresql.org/docs/current/sql-altertable.html,
https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY,
https://www.postgresql.org/docs/current/sql-dropindex.html,
https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-LOCK-TIMEOUT,
https://www.postgresql.org/docs/release/18.0/, https://martinfowler.com/bliki/ParallelChange.html
