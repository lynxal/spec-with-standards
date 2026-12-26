# Transactions

## Rules

- Start a transaction with `pool.begin().await?`, run every statement on `&mut *tx`, and finish
  with `tx.commit().await?`. If the transaction is dropped without a commit (an early `?`, or a
  panic), sqlx rolls it back.

```rust
pub async fn transfer(pool: &PgPool, from: AccountId, to: AccountId, cents: i64) -> Result<(), StoreError> {
    let mut tx = pool.begin().await?;
    sqlx::query("UPDATE accounts SET balance = balance - $1 WHERE id = $2")
        .bind(cents).bind(from.as_uuid()).execute(&mut *tx).await?;
    sqlx::query("UPDATE accounts SET balance = balance + $1 WHERE id = $2")
        .bind(cents).bind(to.as_uuid()).execute(&mut *tx).await?;
    tx.commit().await?;
    Ok(())
}
```

- Keep transactions short. Don't call external services, wait for user input or sleep inside one.
- Inside a transaction, every query uses the transaction, never the pool. Using the pool would
  run the query on another connection, outside the transaction.
- Choose the isolation level deliberately. With `REPEATABLE READ` or `SERIALIZABLE`, retry the
  whole transaction on serialization failures (`40001`) and deadlocks (`40P01`), a bounded
  number of times.
- Enforce invariants with database constraints (`UNIQUE`, `FOREIGN KEY`, `CHECK`) as well as in
  code.
- For concurrent updates to the same row, use optimistic locking (a `version` column checked in
  the `WHERE` clause) or `SELECT ... FOR UPDATE`.
- When a database change must also publish an event, write the event to an outbox table in the
  same transaction, and publish it from there.

Sources: https://docs.rs/sqlx/latest/sqlx/struct.Transaction.html,
https://www.postgresql.org/docs/current/transaction-iso.html,
https://www.postgresql.org/docs/current/errcodes-appendix.html,
https://microservices.io/patterns/data/transactional-outbox.html
