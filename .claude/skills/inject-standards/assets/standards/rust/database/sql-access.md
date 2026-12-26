# SQL Access

Schema design, data types, SQL style and database security are in the inherited postgres/ standards.

Baseline: `sqlx` with PostgreSQL. *(profile choice)* The rules apply to any driver.

## Setup

- One connection pool per database per process, created in `main` and passed down. Configure
  it explicitly: `max_connections`, `acquire_timeout`, `idle_timeout`, `max_lifetime`.
- The application's database user has only the privileges it needs. Migrations run as a separate
  user (see database/migrations).
- Set a server-side `statement_timeout` for the application role, so a slow query can't hold a
  connection forever.

## Queries

- Use the compile-time checked macros (`sqlx::query!`, `sqlx::query_as!`) for static SQL. Commit
  the `.sqlx/` offline data (`cargo sqlx prepare`), so builds and CI don't need a live database.
- Bind every value as a parameter (`$1`, `.bind()`). Never build SQL with `format!` or string
  concatenation. Dynamic table or column names come from a fixed allowlist in code.
- List columns explicitly; no `SELECT *`.
- Query functions live in a store module that maps rows to domain types and database errors to
  domain errors:

```rust
pub async fn device_by_id(pool: &PgPool, id: DeviceId) -> Result<Device, StoreError> {
    sqlx::query_as::<_, DeviceRow>("SELECT id, name, last_seen FROM devices WHERE id = $1")
        .bind(id.as_uuid())
        .fetch_optional(pool)
        .await?
        .map(Device::from)
        .ok_or(StoreError::NotFound)
}
```

- Map constraint errors to domain errors (`DatabaseError::is_unique_violation()` → `Conflict`),
  so callers never inspect SQL error codes.
- Paginate large results with keyset pagination (`WHERE id > $1 ORDER BY id LIMIT $2`), not
  growing `OFFSET`s.
- Use `fetch` (a stream) for large result sets instead of `fetch_all`.

Sources: https://docs.rs/sqlx/latest/sqlx/, https://docs.rs/sqlx/latest/sqlx/macro.query.html,
https://docs.rs/sqlx/latest/sqlx/postgres/type.PgPoolOptions.html,
https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html,
https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-STATEMENT-TIMEOUT
