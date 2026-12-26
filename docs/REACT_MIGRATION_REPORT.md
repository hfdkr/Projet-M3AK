# From static pages to React

> Describes 2.0 as committed on 25 December 2026 (`da467d1`). Later work: [IMPLEMENTATION_REPORT](IMPLEMENTATION_REPORT.md).

## Why

The first version had 22 HTML pages and 13 scripts with the same header, sidebar and footer copied in each. A change to the menu meant 22 edits, translations were swapped into the page after loading, and session state was handled by hand. With real accounts and requests, these pages would also have needed data loading, errors and access checks, each written 22 times.

React gives shared components, one router and typed data. Next.js was considered and not chosen: the project already needs an Express server, and server rendering would add a second one. The cost is that the first text waits for JavaScript (see below).

## Old address → new address

The server answers the old addresses with a permanent redirect (`backend/src/utils/legacy-redirects.js`).

| Old | New | Note |
|---|---|---|
| `index.html` | `/` | |
| `auth/login`, `signup`, `onboarding` | `/login`, `/signup`, `/welcome` | Now with real accounts |
| `auth/forgot-password`, `reset-password` | `/forgot-password` | Says honestly that email reset does not exist yet |
| `auth/region-restricted` | `/` | Removed: no rule behind it |
| `app/home` | `/services` | |
| `app/overview`, `admin-pages/compte` | `/dashboard`, `/profile` | |
| `app/registry`, `interior`, `housing`, `education`, `jobs`, `health` | `/services?category=…` | |
| `app/finance`, `payments` | `/services?category=taxes-payments` | Merged |
| `app/transport` | `/transport` | Trip planner |
| `app/emergence` | `/emergency` | Works offline |
| `app/assistant`, `support` | `/assistant`, `/help` | |
| `app/coming-soon` | `/services` | Removed |

## Features left out

These looked real but were not, and nothing in the project supports them: the hold-to-call SOS that called nobody, wallet and payments, invented appointments and personal data, Google sign-in, medical ID, identity-card collection, notifications, and the emergency map of fixed places in one city.

## Before and after

The same Edge browser on the same computer, 412 px phone, processor slowed 4 times, 1.6 Mbit/s with 150 ms delay, empty cache, median of 3 runs. Both sites were served locally, but the old one still loaded Tailwind and fonts from other servers.

| Page | Main content visible | Downloaded | Requests |
|---|---|---|---|
| Landing | 3.2 s → 1.8 s | 543 → 227 kB | 26 → 25 |
| Services | 2.0 s → 1.7 s | 1124 → 213 kB | 46 → 25 |
| Sign in | 5.0 s → 1.7 s | 325 → 181 kB | 21 → 23 |

The new Services page also loads the real catalogue from a database; the old one had it written in the page. The sign-in figure was measured just before the last bundling change. More in [ENGINEERING_QUALITY_REPORT](ENGINEERING_QUALITY_REPORT.md).

Dependencies and their reasons: [DEPENDENCIES](DEPENDENCIES.md).

## Left to do

1. Once 2.0 is deployed and checked on its new host, remove or archive the old files: `index.html`, `pages/`, `js/`, `assets/`, `server.js`.
2. Pre-render the public pages if search engines or slow phones matter more later.
