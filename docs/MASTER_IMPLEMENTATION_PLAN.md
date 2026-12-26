# Implementation plan

Plan for turning M3AK 2.0 into a full digital-services platform, and its state on 26 December 2026. Work is local, on the branch `m3ak-2.0`, not committed. Version 1 files are untouched.

## Rules kept throughout

- No service removed without saying so; no invented fee, procedure, phone number or link.
- No push, merge, deployment or commit without approval. Destructive tests only on private databases with "test" in their name.
- The migration only adds: an older version of the app keeps working on the new database.

## Phases

| Phase | Content | State |
|---|---|---|
| 0 Protect | Inventory, private test database cluster | Done |
| 1 Structure | New pages, API modules and tables ([FEATURE_INVENTORY](FEATURE_INVENTORY.md)) | Done |
| 2 Catalogue | 29 to 73 services, 8 to 16 topics, labels and sources ([sources](SERVICE_CATALOGUE_SOURCES.md)) | Done; 52 services still need a full check |
| 3 Open data | World Bank figures, OpenStreetMap places | Done |
| 4 Design | [Research](CREATIVE_RESEARCH.md), [direction](M3AK_CREATIVE_DIRECTION.md), [system](DESIGN_SYSTEM.md) | Done |
| 5 Motion and 3D | Hero relief with drawn fallback, request story | Done; no video, no rights-cleared footage |
| 6 Phone | Installable app, offline catalogue and emergency page | Done; not tried on a physical phone |
| 7 Content | 14 guides and offers, saved, recently viewed, popular from real counts | Done |
| 8 Languages | Address per language, right to left | Done; native reading still needed |
| 9 Quality | Accessibility, performance, security | Done, see [report](IMPLEMENTATION_REPORT.md) |
| 10 Documents | This folder | Done |

## Next, in this order

1. **Approve the local commit** on `m3ak-2.0`.
2. Update your development database: `npm run db:migrate`, then `npm run db:seed`.
3. Create the test database `m3ak_test` (needs the PostgreSQL administrator password) and run `npm test`.
4. Native readers check the Arabic and French texts.
5. Check the 52 services that are not "Checked", from [the list](SERVICE_CATALOGUE_SOURCES.md).
6. Before any deployment: hosted database, backups, account deletion and retention rules (law 09-08), a limit on response size (compression) at the host, and [DEPLOYMENT](DEPLOYMENT.md).

## Later, if wanted

| Idea | Needs |
|---|---|
| Email: password reset, notices | An email provider |
| Phone notifications | Push keys and a consent screen |
| Native app | The API is ready under `/api/v1`; add token sign-in, because the cookie is for browsers |
| Job offers and doctor directory | A partner or an official open source; none was found |
