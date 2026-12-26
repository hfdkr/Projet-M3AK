# Architecture

```mermaid
flowchart LR
  B[Browser<br/>React app, service worker] -->|HTTPS| P[Proxy or CDN<br/>of the host]
  P --> N[Node server<br/>Express]
  N -->|built files| B
  N --> D[(PostgreSQL)]
  N -.->|only with a key| A[Anthropic API]
  B -.->|Nearby page| O[OpenStreetMap<br/>map and places]
```

One Node process serves the site and the API on one origin: no CORS, a simple cookie, and one thing to deploy. The process keeps nothing that matters in memory, so several copies can run.

## Folders

| Path | Content |
|---|---|
| `frontend/src/app` | Router, start, crash and not-found pages |
| `frontend/src/features/<name>` | Pages and queries of one feature |
| `frontend/src/components` | Shared pieces, see [DESIGN_SYSTEM](DESIGN_SYSTEM.md) |
| `frontend/src/i18n`, `lib`, `types` | Texts; API client, cache, forms; API types |
| `backend/src/modules/<name>` | Routes, service and rules of one feature |
| `backend/src/middleware`, `utils`, `config` | Shared server code |
| `backend/prisma` | Schema, migrations, catalogue seed |
| `backend/scripts` | Administrator account, unblock, backup, restore |
| `frontend/src/data` | Open data with its source and date |
| `e2e` | Browser tests |
| `index.html`, `pages/`, `js/`, `assets/`, `server.js` at the root | The old site, kept until 2.0 is deployed and checked |

## Path of an API request

Security headers → blocked address? → general limit → origin and JSON check → body (50 kB) → session → route: role, input rules, service → answer in the common format. Errors all go through `error.middleware.js`, which hides internal details.

## Routes of the site

Every address starts with the language: `/ar`, `/fr` or `/en`. An address without it is completed with the saved language, then the browser's. `lib/navigation.tsx` adds the prefix, so pages write `/services`.

| Access | Routes |
|---|---|
| Everyone | `/`, `/services`, `/services/:slug`, `/guides`, `/guides/:slug`, `/nearby`, `/transport`, `/emergency`, `/assistant`, `/help`, `/contact`, `/how-it-works`, `/about`, `/data`, `/privacy`, `/terms`, `/login`, `/signup`, `/forgot-password` |
| Signed in | `/welcome`, `/dashboard`, `/services/:slug/request`, `/requests`, `/requests/:id`, `/saved`, `/notifications`, `/profile` |
| Administrator | `/admin`, `/admin/requests`, `/admin/requests/:id`, `/admin/services`, `/admin/categories`, `/admin/articles`, `/admin/messages`, `/admin/users`, `/admin/security` |

Hiding a page in the browser is a convenience. The API makes the decision.

## Conventions

- A page is `<Name>Page.tsx` in its feature, added to `app/router.tsx`. Pages load on demand, except the landing page and the catalogue.
- Server data goes through TanStack Query with a key from `lib/query.ts`. Private data must use `keys.user(userId, …)`.
- Writes use `useAction`, which ignores a second click while the first is running.
- Texts go in `i18n/en.ts` first; `fr.ts` and `ar.ts` must have the same shape.
- API input is checked by a zod schema in the route. Services never read `req`.
- Filters and page numbers live in the address, so a view can be shared and the back button works.
