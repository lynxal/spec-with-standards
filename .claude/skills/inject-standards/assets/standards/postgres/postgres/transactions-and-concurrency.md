# Transactions and Concurrency

The language profiles' database/transactions files cover the client-side helper. These are the
database-side rules.

## Isolation

- The default `READ COMMITTED` is fine for most statements. Each statement sees data committed
  before it started.
- Read-modify-write logic across several statements needs one of:
  - a single statement doing the change (`UPDATE ... SET balance = balance - $1 WHERE ... AND
    balance >= $1`)
  - row locks (`SELECT ... FOR UPDATE`)
  - optimistic locking (a `version` column checked in the `WHERE` clause)
  - `REPEATABLE READ` or `SERIALIZABLE` isolation, with retries
- At `REPEATABLE READ` and `SERIALIZABLE`, retry the whole transaction on SQLSTATE `40001`
  (serialization failure). Retry on `40P01` (deadlock detected) at any level. Use a bounded
  number of attempts.

## Locks

- Lock rows in a consistent order (for example by primary key) to avoid deadlocks.
- Work queues in a table: `SELECT ... FOR UPDATE SKIP LOCKED LIMIT n`, so workers don't block each
  other.
- Use advisory locks (`pg_advisory_xact_lock`) for application-level mutual exclusion, such as a
  single migration runner or a singleton job. Prefer the transaction-scoped form, which releases
  automatically.

## Timeouts

- Set timeouts per application role or session, not in `postgresql.conf`, which would affect
  every session. The PostgreSQL docs advise against setting them server-wide:
  - `statement_timeout`: caps any one query
  - `lock_timeout`: caps waiting for a lock
  - `idle_in_transaction_session_timeout`: kills sessions that left a transaction open
  - `transaction_timeout` (PostgreSQL 17+): caps a whole transaction

  ```sql
  ALTER ROLE app_rw SET statement_timeout = '30s';
  ALTER ROLE app_rw SET idle_in_transaction_session_timeout = '60s';
  ```

- Keep transactions short. A transaction left open holds its locks and stops vacuum from removing
  dead rows in every table.
- Never wait for user input, network calls or sleeps inside a transaction.

Sources: https://www.postgresql.org/docs/current/transaction-iso.html,
https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html,
https://www.postgresql.org/docs/current/explicit-locking.html,
https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE,
https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADVISORY-LOCKS,
https://www.postgresql.org/docs/current/runtime-config-client.html,
https://www.postgresql.org/docs/current/errcodes-appendix.html,
https://www.postgresql.org/docs/current/routine-vacuuming.html
