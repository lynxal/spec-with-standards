# Schema Design

Baseline: PostgreSQL 18. Features that need 18 are marked *(PG 18)*; the oldest supported major
version is 14 until 2026-11-12, then 15.

## Naming

- All identifiers are lowercase `snake_case`, never quoted. PostgreSQL folds unquoted names to
  lowercase, so `"UserId"` would have to be quoted forever (wiki: Don't Do This).
- Tables are plural nouns (`devices`, `device_sessions`); columns are singular. *(profile choice)*
- Primary key is `id`. Foreign keys are `<referenced_table_singular>_id` (`device_id`).
- Constraint and index names say what they are: `devices_serial_key` (unique),
  `device_sessions_device_id_fkey`, `devices_status_check`, `device_sessions_device_id_idx`.
  These match PostgreSQL's own default names, so explicit and generated names look alike.
- Timestamps end in `_at` (`created_at`), dates in `_on` or `_date`, booleans start with `is_`
  or `has_`. *(profile choice)*

## Keys

- Every table has a primary key.
- Surrogate keys are `bigint GENERATED ALWAYS AS IDENTITY`, not `serial` (wiki: Don't use
  serial), or `uuid` when IDs are created outside the database or must not be guessable.
- Generate UUIDs as version 7 (`DEFAULT uuidv7()` *(PG 18)*). They are ordered by time, so they
  insert into indexes far more efficiently than random version 4 UUIDs.
- Natural unique values (serial numbers, emails) get a `UNIQUE` constraint in addition to the
  surrogate key.

## Constraints

- Columns are `NOT NULL` unless "unknown" is a real, meaningful state.
- Every relationship is a `FOREIGN KEY` with an explicit `ON DELETE` choice (`RESTRICT` by
  default, `CASCADE` only for rows owned by the parent).
- Index the referencing columns of every foreign key. PostgreSQL doesn't create that index, and
  without it deletes and updates on the parent scan the whole child table.
- Encode rules the data must always satisfy as `CHECK` constraints (`CHECK (ends_at > starts_at)`)
  or exclusion constraints, not only in application code.
- Prevent overlapping time ranges with an exclusion constraint, or with
  `PRIMARY KEY`/`UNIQUE ... WITHOUT OVERLAPS` *(PG 18)*. Both need the `btree_gist` extension
  when they combine plain columns with the range, for example `(room_id, during WITHOUT OVERLAPS)`.

## Structure

- Normalize first. Denormalize only for a measured read-performance need, and keep the copy in
  sync in the same transaction.
- Use `jsonb` for data that's genuinely schemaless (external payloads, settings). Fields you
  filter, join or constrain on become real columns.
- Don't use table inheritance or rules (wiki: Don't Do This). Use declarative partitioning for
  very large tables, and triggers or application code instead of rules.
- Document tables and non-obvious columns with `COMMENT ON`.

```sql
CREATE TABLE devices (
    id          uuid        PRIMARY KEY DEFAULT uuidv7(),
    serial      text        NOT NULL CONSTRAINT devices_serial_key UNIQUE,
    name        text        NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
    status      text        NOT NULL DEFAULT 'offline'
                            CONSTRAINT devices_status_check CHECK (status IN ('online', 'offline', 'retired')),
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE device_sessions (
    id          bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    device_id   uuid        NOT NULL REFERENCES devices (id) ON DELETE CASCADE,
    started_at  timestamptz NOT NULL DEFAULT now(),
    ended_at    timestamptz,
    CHECK (ended_at IS NULL OR ended_at >= started_at)
);
CREATE INDEX device_sessions_device_id_idx ON device_sessions (device_id);
```

Sources: https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS,
https://wiki.postgresql.org/wiki/Don't_Do_This,
https://www.postgresql.org/docs/current/ddl-identity-columns.html,
https://www.postgresql.org/docs/current/functions-uuid.html,
https://www.postgresql.org/docs/current/ddl-constraints.html,
https://www.postgresql.org/docs/current/btree-gist.html,
https://www.postgresql.org/docs/current/datatype-json.html,
https://www.postgresql.org/docs/current/ddl-partitioning.html,
https://www.postgresql.org/docs/release/18.0/, https://www.postgresql.org/support/versioning/
