# Database Security

## Roles

- Use separate roles with separate credentials *(profile choice of names)*:
  - `app_owner` (`NOLOGIN`): owns the schema and its objects
  - `app_migrator`: runs migrations as `app_owner`
  - `app_rw`: the application, with only `SELECT`/`INSERT`/`UPDATE`/`DELETE` on the tables it
    needs
  - `app_ro`: read-only access for reporting
- Applications never connect as a superuser or as the object owner. They can't run DDL, and
  they can't bypass row-level security.
- Grant privileges to group roles and add login roles to the groups. Set
  `ALTER DEFAULT PRIVILEGES` so new tables get the right grants automatically.

## Schemas and `search_path`

- Use a secure schema usage pattern. Don't let untrusted roles create objects in any schema on
  the `search_path`. Since PostgreSQL 15, new databases no longer let `PUBLIC` create in the
  `public` schema; on databases created before 15, run `REVOKE CREATE ON SCHEMA public FROM
  PUBLIC`.
- Put application objects in a dedicated schema owned by `app_owner`.
- `SECURITY DEFINER` functions run with their owner's privileges. Always give them a fixed
  `SET search_path = pg_catalog, pg_temp` (or the app schema followed by `pg_temp`), and revoke
  `EXECUTE` from `PUBLIC`.

## Authentication and transport

- Use `scram-sha-256` password authentication. MD5 passwords are deprecated in PostgreSQL 18 and
  will be removed. Never use `trust` over TCP/IP (wiki: Don't Do This).
- Clients connect over TLS with `sslmode=verify-full`, which checks the certificate and the host
  name. The server accepts only `hostssl` lines for remote connections in `pg_hba.conf`.
- Database credentials come from a secret store or a file, never from source code or committed
  config. Rotate them, and use separate credentials per service.

## Data protection

- Multi-tenant tables that share rows between tenants enable row-level security
  (`ENABLE ROW LEVEL SECURITY` with policies per role), with the tenant passed in a setting. The
  application role must not own the table or have `BYPASSRLS`. *(profile choice to use RLS as a
  second line of defence; authorization in the application stays mandatory)*
- Encrypt or hash sensitive values in the application before storing them when the database
  shouldn't be able to read them (password hashes, tokens). Store only a hash of API tokens.
- Log connections, disconnections and DDL (`log_connections`, `log_disconnections`,
  `log_statement = 'ddl'`). Use `pgaudit` where an audit trail is required. *(profile choice)*
- Never log full statements with parameters in production (`log_statement = 'all'`); they
  contain personal data and secrets.

```sql
CREATE ROLE app_owner NOLOGIN;
CREATE SCHEMA app AUTHORIZATION app_owner;
CREATE ROLE app_rw_group NOLOGIN;
GRANT USAGE ON SCHEMA app TO app_rw_group;
ALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA app
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_rw_group;
CREATE ROLE app_rw LOGIN IN ROLE app_rw_group;  -- password set from the secret store
```

Sources: https://www.postgresql.org/docs/current/user-manag.html,
https://www.postgresql.org/docs/current/ddl-priv.html,
https://www.postgresql.org/docs/current/sql-alterdefaultprivileges.html,
https://www.postgresql.org/docs/current/ddl-schemas.html#DDL-SCHEMAS-PATTERNS,
https://www.postgresql.org/docs/release/15.0/,
https://www.postgresql.org/docs/current/sql-createfunction.html#SQL-CREATEFUNCTION-SECURITY,
https://www.postgresql.org/docs/current/auth-password.html,
https://www.postgresql.org/docs/release/18.0/, https://wiki.postgresql.org/wiki/Don't_Do_This,
https://www.postgresql.org/docs/current/libpq-ssl.html,
https://www.postgresql.org/docs/current/ddl-rowsecurity.html,
https://www.postgresql.org/docs/current/runtime-config-logging.html, https://www.pgaudit.org/,
https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html
