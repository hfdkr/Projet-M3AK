# API reference

Base path: `/api/v1`. The routes are in `backend/src/modules/*/*.routes.js` and the input rules sit next to them as zod schemas; the code is the authority if this page and the code disagree.

## Conventions

| Topic | Rule |
|---|---|
| Success | `{ "success": true, "data": … }`; lists add `"meta": { page, pageSize, total, pageCount }` |
| Failure | `{ "success": false, "error": { "code", "message", "details"? } }`. `code` is stable; the interface translates it |
| Sign-in | HttpOnly session cookie set by the server. There is no token to handle in the browser |
| Writes | `Content-Type: application/json`, and an `Origin` header equal to `APP_ORIGIN` (browsers send it by themselves) |
| Body size | 50 kB at most |
| Lists | `?page=1&pageSize=20`; `pageSize` is 100 at most |
| Caching | `no-store`, except the catalogue and the articles (`public, max-age=30, stale-while-revalidate=300`) |
| Localized text | `{ "en": "…", "fr": "…", "ar": "…" }`, all three required |

## Public

| Method and path | Input | Answer |
|---|---|---|
| GET `/health` | | `{ status: "ok" }`; 503 if the database does not answer |
| POST `/auth/register` | `fullName` 2–120, `email`, `password` 10–128 | 201 `{ user }` and the session cookie. 409 `EMAIL_TAKEN` |
| POST `/auth/login` | `email`, `password` | `{ user }` and the session cookie. 401 `INVALID_CREDENTIALS`, the same for an unknown email |
| POST `/auth/logout` | | 204, session deleted on the server |
| GET `/auth/me` | | `{ user }`, or `{ user: null }` for a visitor |
| GET `/categories` | | Active categories |
| GET `/services` | `category` (slug), `q` (up to 80), `online=1`, `verified=1`, paging | Active services with their `trust` label |
| GET `/services/popular` | | Up to a few services with `views` over 30 days |
| GET `/services/:id` | slug or UUID | One service: requirements, steps, `audience`, `eligibility`, `fees`, `contact`, `sources`, `trust`, `verifiedAt`, `related`, `guides` |
| POST `/services/:slug/views` | | 204. Adds one to today's count; nothing about the visitor is kept. Own limit per address |
| GET `/articles` | `kind` `GUIDE`/`OPPORTUNITY`/`INFORMATION` | Published articles |
| GET `/articles/:slug` | | One article with its services in order |
| POST `/messages` | `fullName`, `email`, `topic` `question`/`problem`/`content`/`privacy`/`other`, `message` 10–2000 | 201 `{ reference }`. 5 per hour and address |
| POST `/assistant` | `question` 1–500, `history` (up to 5 `{question, answer}`), `lang` `en`/`fr`/`ar` | `{ answer, mode, services }`; `services` are links to matching services. Nothing is stored. 502 `ASSISTANT_UNAVAILABLE` |

## Signed-in citizen

| Method and path | Input | Answer |
|---|---|---|
| POST `/auth/password` | `currentPassword`, `password` | 204. All other sessions end; a new cookie is set. 400 `WRONG_PASSWORD` |
| GET `/users/me` | | `{ user }` |
| PATCH `/users/me` | any of `fullName`, `phone`, `city`, `isOnboarded: true` | `{ user }` |
| GET `/dashboard` | | `recentRequests` (5) and `counts` |
| POST `/requests` | `serviceId`, `submissionId` (UUID made by the form), `details` 10–2000, `contactPhone` (Moroccan), `city` | 201. Sending the same `submissionId` again answers 200 with the first request. 409 `NOT_REQUESTABLE` |
| GET `/requests/my` | `status`, paging | Own requests |
| GET `/requests/:id` | | Own request with its history. Someone else's request answers 404, like one that does not exist |
| GET `/saved` | | Saved services |
| PUT, DELETE `/saved/:serviceId` | | Safe to repeat. 409 `SAVED_LIMIT` after 100 |
| GET `/notifications` | paging | Own notifications; `meta.unread` |
| POST `/notifications/read` | `id`, or nothing for all | |
| POST `/requests/:id/cancel` | | Request. 409 `NOT_CANCELLABLE` once a decision is taken |

## Administrator

All under `/admin`; anyone else gets 401 or 403.

| Method and path | Input | Answer |
|---|---|---|
| GET `/admin/overview` | | Counts, latest changes, most opened services |
| GET `/admin/users` | `q`, paging | Accounts with their number of requests |
| PATCH `/admin/users/:id` | `isActive` | Suspending ends every session at once. 409 `ADMIN_ACCOUNT` for administrators |
| GET, POST, PATCH `/admin/articles` | `slug`, `kind`, `title`, `summary`, `body`; optional `serviceSlugs`, `isPublished`, `sortOrder` and the proof fields | |
| GET, PATCH `/admin/messages` | `status` `NEW`/`IN_PROGRESS`/`CLOSED` | |
| GET `/admin/requests` | `status`, `q`, paging | All requests |
| GET `/admin/requests/:id` | | Request, citizen and history |
| PATCH `/admin/requests/:id/status` | `status`, `note` (required for `ACTION_REQUIRED` and `REJECTED`) | Request. 409 `INVALID_TRANSITION`, 409 `STATUS_CHANGED` if someone else changed it first, 400 `NOTE_REQUIRED` |
| GET, POST `/admin/categories` | `slug`, `name`, `description`, `icon`; optional `sortOrder`, `isActive` | |
| PATCH `/admin/categories/:id` | any of the above | |
| GET, POST `/admin/services` | `slug`, `categoryId`, `name`, `summary`, `requirements`, `steps`; optional `audience`, `eligibility`, `fees`, `contact`, `officialUrl` (http/https), `isRequestable`, `isActive`, `sortOrder` | |
| PATCH `/admin/services/:id` | any of the above | |
| GET `/admin/blocked-ips` | `status` `ACTIVE`/`EXPIRED`/`RELEASED`, paging | |
| POST `/admin/blocked-ips/:id/release` | | Unblocks the address and clears its counters |
| GET `/admin/security-events` | `type`, `ip`, paging | |

Proof fields: `trust` (`VERIFIED`, `GENERAL`, `PENDING`), `sources` (up to 6 `{ title, url }`), `verifiedAt`. `VERIFIED` without a source and a date answers 400 `PROOF_REQUIRED`.

There is no delete endpoint: an item is hidden with `isActive: false`, so old requests keep their service.

### Request statuses

```mermaid
stateDiagram-v2
  [*] --> SUBMITTED
  SUBMITTED --> IN_REVIEW
  SUBMITTED --> ACTION_REQUIRED
  SUBMITTED --> REJECTED
  IN_REVIEW --> ACTION_REQUIRED
  IN_REVIEW --> APPROVED
  IN_REVIEW --> REJECTED
  ACTION_REQUIRED --> IN_REVIEW
  ACTION_REQUIRED --> REJECTED
  APPROVED --> COMPLETED
  SUBMITTED --> CANCELLED: citizen
  IN_REVIEW --> CANCELLED: citizen
  ACTION_REQUIRED --> CANCELLED: citizen
```

## General errors

| Status | Codes |
|---|---|
| 400 | `VALIDATION_ERROR` (with `details` per field), `INVALID_JSON`, `INVALID_URL` |
| 401 | `UNAUTHENTICATED` |
| 403 | `FORBIDDEN`, `BAD_ORIGIN`, `BAD_CONTENT_TYPE` |
| 404 | `NOT_FOUND`, `UNKNOWN_ENDPOINT` |
| 409 | `ALREADY_EXISTS`, `IN_USE` |
| 413, 415 | `BODY_TOO_LARGE`, `UNSUPPORTED_ENCODING` |
| 429 | `RATE_LIMITED`, with `Retry-After` in seconds |
| 500, 503 | `INTERNAL_ERROR`; `SERVICE_UNAVAILABLE` with `Retry-After` |
