# Database design

PostgreSQL, through Prisma. Schema: `backend/prisma/schema.prisma`. Migrations: `20261225000000_init`, then `20261226000000_content_and_citizen_tools`, which only adds columns and tables. Tested on PostgreSQL 19 on Windows; CI is set up for PostgreSQL 18 but has not run yet.

## Entities

```mermaid
erDiagram
  users ||--o{ sessions : "has"
  users ||--o{ service_requests : "sends"
  categories ||--o{ services : "groups"
  services ||--o{ service_requests : "is asked for in"
  users ||--o{ saved_services : "keeps"
  services ||--o{ saved_services : "is kept in"
  services ||--o{ service_views : "is counted in"
  users ||--o{ notifications : "receives"
  service_requests ||--o{ notifications : "announces"
  articles
  support_messages
  service_requests ||--|{ request_status_history : "records"
  users |o--o{ request_status_history : "changed by"
  blocked_ips
  security_events
  rate_counters
```

| Table | Purpose |
|---|---|
| `users` | Citizens and administrators (`role`). Argon2id password hash |
| `sessions` | Server-side sessions. Holds the SHA-256 digest of the cookie token, never the token |
| `categories`, `services` | The catalogue. Names, summaries, requirements and steps are JSON with `en`, `fr`, `ar` |
| `saved_services` | What a citizen keeps, at most once each |
| `service_views` | One counter per service and day. No visitor, address or account |
| `notifications` | One per decision on a request, with the moment it was read |
| `articles` | Guides, offers and information, linked to services by their address |
| `support_messages` | Messages of the contact form |
| `service_requests` | A citizen's request, with a reference such as `M3-7KQ2XW9A` that is safe to read aloud (no 0/O, 1/I) |
| `request_status_history` | One row per status change, including the first. Append-only |
| `blocked_ips` | Temporary address blocks. No link to `users` on purpose: a block never touches an account |
| `security_events` | What happened, never what was sent |
| `rate_counters` | Counters shared by all app instances. `UNLOGGED`: fast, and losing them in a crash is harmless |

`services` and `articles` also hold `sources`, `trust` and `verified_at`.

There are no tables for payments, appointments or documents: the old pages showed invented data for these and no real feature exists behind them.

## Rules the database enforces itself

- **Foreign keys.** Deleting a user removes their sessions. A user or service that has requests, and a category that has services, cannot be deleted. Removing an administrator keeps the history and empties `changed_by_id`.
- **Uniqueness.** Email, slugs, reference, token digest, and (`user_id`, `submission_id`), which is what makes a double click safe.
- **Checks.** Lower-case email, slug format, all three languages present and not empty, http(s) official links, reference format, dates in the right order, positive counters, and no status "change" to the same status.
- **History trigger.** Updating or deleting history rows is refused, except when a foreign key does it (removing the request or the administrator).

The rules are repeated in the API for clear messages. The database is the last line, for scripts and manual edits.

## Indexes

Each one serves a query the app makes:

| Index | Query |
|---|---|
| `service_requests (user_id, created_at desc)` | A citizen's list and dashboard |
| `service_requests (status, created_at desc)` | The administrator's list by status |
| `services (category_id, is_active, sort_order)` | A topic of the catalogue |
| `request_status_history (request_id, created_at)` | A request's timeline |
| `sessions (token_hash)` unique, `(user_id)`, `(expires_at)` | Every signed-in request; sign out everywhere; clean-up |
| `blocked_ips (status, expires_at)`, `security_events (created_at)`, `(ip_address, created_at)`, `rate_counters (expires_at)` | Block list, security page, clean-up |
| `users (created_at desc)`, `service_requests (service_id)`, `request_status_history (changed_by_id)` | User list; foreign-key checks |

Search uses `LIKE` on `services.search_text`. That is right for a catalogue of dozens of services; past a few thousand, add a `pg_trgm` index.

## Changing the schema

1. Edit `schema.prisma`, then `npm run db:migrate:dev -w backend -- --name what_changes` on a development database.
2. Read the generated SQL. Prisma does not know about the checks, functions and trigger in the first migration, so make sure it does not drop them.
3. Run the backend tests on a fresh test database.
4. In production: back up, then `npm run db:migrate` (`prisma migrate deploy`: applies what is missing and never resets).

**Rollback.** Prisma has no down-migrations. Prefer changes that the previous version of the app can live with: add first, remove in a later release. If a migration fails, fix it and mark it with `prisma migrate resolve`. If data was damaged, restore the backup into a new database and point `DATABASE_URL` to it.

Never run `prisma migrate reset` or `prisma db push` against a database whose data matters.

## Backup and restore

```bash
npm run db:backup -w backend                      # writes backend/backups/m3ak-<date>.dump (ignored by Git)
RESTORE_DATABASE_URL=postgresql://…/m3ak_restore \
  npm run db:restore -w backend -- backups/m3ak-<date>.dump
```

Needs `pg_dump` and `pg_restore`. Restore only accepts a separate, empty database and refuses `DATABASE_URL`. Drill done on 25 December 2026 on test data: row counts, checksums, 76 constraints and the trigger were identical, and a second restore into the same database was refused.

Dumps contain personal data: keep them encrypted, away from the server. Backups are **not** scheduled: the hosting service must do it (daily, plus point-in-time recovery if available).

## Data kept

Expired sessions are deleted hourly; security events after 30 days; ended blocks after 90 days. Accounts and requests are kept until someone decides otherwise. **To decide before real use:** a retention period and an account-deletion process, as Moroccan law 09-08 on personal data requires a legal review.
