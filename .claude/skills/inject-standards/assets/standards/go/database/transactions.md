# Transactions

## Rules

- `BeginTx(ctx, opts)` then `defer tx.Rollback()` immediately. Rollback after a successful
  Commit is a harmless no-op (`sql.ErrTxDone`). Always check the `Commit` error.
- Wrap the pattern in one helper so it isn't re-implemented:

```go
func WithTx(ctx context.Context, db *sql.DB, opts *sql.TxOptions, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, opts)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback() //nolint:errcheck // no-op after Commit
	if err := fn(tx); err != nil {
		return err
	}
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit tx: %w", err)
	}
	return nil
}
```

- Inside a transaction, use only `tx` — never the `*sql.DB`. Mixing them can deadlock when the
  pool runs out of connections, and the work isn't part of the transaction.
- Keep transactions short. No network calls, no waiting on users or queues while a transaction
  is open.
- Set the isolation level explicitly when correctness depends on it. Retry serialization and
  deadlock failures (PostgreSQL SQLSTATE `40001`, `40P01`) a bounded number of times by
  re-running the whole function, which must therefore be safe to repeat.
- Enforce uniqueness and invariants with database constraints, not check-then-insert in Go.
- Concurrent updates to the same row: optimistic locking with a `version` column
  (`UPDATE ... WHERE id = $1 AND version = $2`), or `SELECT ... FOR UPDATE` when contention
  is expected.
- Publishing an event together with a database change: write it to an outbox table in the same
  transaction and send it from a separate worker. Never send it from inside the transaction.

Sources: https://go.dev/doc/database/execute-transactions, https://pkg.go.dev/database/sql#Tx,
https://www.postgresql.org/docs/current/transaction-iso.html
