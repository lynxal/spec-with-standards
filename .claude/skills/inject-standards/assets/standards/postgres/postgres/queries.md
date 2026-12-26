# Writing Queries

## Safety

- Application queries pass every value as a bind parameter (`$1`), never through string
  building. Identifiers that must be dynamic come from a fixed allowlist in code, or are quoted
  with `format('%I', ...)` / `quote_ident` inside PL/pgSQL (OWASP).
- Name the columns you read and write. No `SELECT *` in application code, and always give a
  column list to `INSERT`.

## Correctness

- Don't use `NOT IN (subquery)`. One `NULL` in the subquery makes it match nothing. Use
  `NOT EXISTS` (wiki: Don't Do This).
- Don't use `BETWEEN` for time ranges, because both ends are inclusive. Use half-open ranges:
  `created_at >= $1 AND created_at < $2` (wiki: Don't Do This).
- Compare with `NULL` using `IS NULL` / `IS DISTINCT FROM`, never `= NULL`.
- Every `UPDATE` and `DELETE` has a `WHERE` clause, and code checks the affected row count when
  exactly one row is expected.
- Insert-or-update uses `INSERT ... ON CONFLICT (...) DO UPDATE`, not "select, then insert".
- Use `RETURNING` to get generated values and changed rows in the same statement. *(PG 18 adds
  `OLD` and `NEW` in `RETURNING`.)*
- Paginate with keyset conditions (`WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC,
  id DESC LIMIT $3`), not growing `OFFSET`s. `ORDER BY` always ends with a unique column, so the
  order is stable.
- `ORDER BY` is required whenever order matters. Without it, PostgreSQL returns rows in any
  order.

## Style *(profile choice)*

- Keywords in uppercase, identifiers in lowercase, one clause per line, and trailing commas
  avoided. Explicit `JOIN ... ON`, never comma joins.
- Use common table expressions (`WITH`) to name steps of a complex query. A non-recursive,
  side-effect-free CTE referenced once is inlined into the main query. Use `MATERIALIZED` or
  `NOT MATERIALIZED` only when a plan shows it helps.
- Prefer one set-based statement over a loop of single-row statements from the application.
- Lint SQL files with `sqlfluff` (dialect `postgres`) in CI.

```sql
SELECT d.id, d.name, count(s.id) AS session_count
FROM devices AS d
LEFT JOIN device_sessions AS s
    ON s.device_id = d.id
   AND s.started_at >= $1
   AND s.started_at <  $2
WHERE d.status <> 'retired'
GROUP BY d.id, d.name
ORDER BY session_count DESC, d.id
LIMIT 50;
```

Sources: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html,
https://wiki.postgresql.org/wiki/Don't_Do_This,
https://www.postgresql.org/docs/current/functions-comparison.html,
https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT,
https://www.postgresql.org/docs/current/dml-returning.html,
https://www.postgresql.org/docs/current/queries-with.html,
https://www.postgresql.org/docs/current/queries-order.html,
https://www.postgresql.org/docs/current/plpgsql-statements.html#PLPGSQL-QUOTE-LITERAL-EXAMPLE,
https://docs.sqlfluff.com/en/stable/
