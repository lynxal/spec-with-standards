# Data Types

Most rules here come from the PostgreSQL wiki's "Don't Do This" page, which PostgreSQL
contributors maintain.

| Use | Not | Why |
|---|---|---|
| `timestamptz` | `timestamp` (without time zone) | `timestamptz` is an absolute point in time. `timestamp` silently means "whatever zone the writer was in". |
| `text` (with a `CHECK` on length if needed) | `varchar(n)` by default, `char(n)` | `char(n)` pads with spaces. `varchar(n)` has no speed benefit, and changing `n` later is harder than changing a `CHECK`. |
| `numeric(p, s)`, or `bigint` minor units (cents) | `money`, `real`, `double precision` for money | `money` depends on the `lc_monetary` setting. Floating point can't represent decimal amounts exactly. |
| `bigint GENERATED ... AS IDENTITY` | `serial` / `bigserial` | Identity columns are standard SQL and have clearer ownership and permissions. |
| `uuid` | `text` holding UUIDs | 16 bytes instead of 36 or more, and the format is validated. |
| `boolean` | `smallint` 0/1 or `'Y'`/`'N'` | It says what it means. |
| `jsonb` | `json` | `jsonb` can be indexed and compared. Use `json` only when the exact original text must be kept. |
| `inet` / `cidr` | `text` for IP addresses | Validation, plus operators such as `<<` (is contained by). |
| `tstzrange` | two loose columns, where overlap matters | Range operators, and exclusion constraints against overlaps. |
| `bytea` | `text` holding base64 | Smaller, with no encoding step. |

## Rules

- Store times as `timestamptz`, and convert to local time only for display. Never store UTC in a
  plain `timestamp` either.
- Don't use `timetz`, `CURRENT_TIME`, `timestamp(0)`/`timestamptz(0)` (which round rather than
  truncate), or `+HH:mm` strings as time zone names.
- Fixed sets of values: a `text` column with a `CHECK (status IN (...))`, or a lookup table with
  a foreign key when the set changes at runtime or carries data. PostgreSQL `enum` types are fine
  for values that never change, but values can't be removed from them. *(profile choice)*
- Use `bigint` for IDs and counters that can grow. `integer` overflows at about 2.1 billion.
- Keep the database encoding `UTF8`; never `SQL_ASCII`.

Sources: https://wiki.postgresql.org/wiki/Don't_Do_This,
https://www.postgresql.org/docs/current/datatype-datetime.html,
https://www.postgresql.org/docs/current/datatype-character.html,
https://www.postgresql.org/docs/current/datatype-numeric.html,
https://www.postgresql.org/docs/current/datatype-money.html,
https://www.postgresql.org/docs/current/datatype-json.html,
https://www.postgresql.org/docs/current/datatype-net-types.html,
https://www.postgresql.org/docs/current/rangetypes.html,
https://www.postgresql.org/docs/current/datatype-enum.html
