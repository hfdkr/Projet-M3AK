# Caching and loading

Goal: something useful on screen at once, never someone else's data, and no spinner in the middle of an empty page.

## What is kept where

| Data | Where | How long |
|---|---|---|
| Catalogue (categories, services, articles) | Memory and IndexedDB, through TanStack Query | Fresh for 5 minutes, kept for a day |
| Who is signed in | Memory only | Asked again on each page load |
| Requests, saved services, notifications, profile, dashboard, administration | Memory only, under a key with the user's id | Fresh for 30 seconds, dropped at sign-out |
| Scripts, styles, fonts | Service worker and browser cache; names contain a hash | Until the next version |
| Services viewed in this tab | `sessionStorage` | Until the tab closes or the session ends |
| Places from OpenStreetMap | Memory only | 10 minutes |
| Emergency card | The page itself; never stored or sent | Until the page is left |
| Language and theme | `localStorage` | Until changed |

Never stored in the browser: passwords, tokens, private API answers. The session cookie is HttpOnly, so scripts cannot read it. API answers are `no-store`, except the catalogue.

Query keys start with `public`, `session` or `user` (`frontend/src/lib/query.ts`). Only `public` queries are written to IndexedDB. Signing out clears everything under `user`, and a `BroadcastChannel` message does the same in the other tabs.

There is no Redis: PostgreSQL answers the catalogue quickly at this size, and the counters that must be shared are already there. Add a cache when a measurement shows the need.

## First visit

1. `index.html` contains a static shell in the page's colours, so there is no white flash. `boot.js` applies the theme and language before the first paint.
2. The page's code, the translations and the session question start in parallel.
3. Skeletons with the shape of the real content hold the space (measured layout shift: 0.001 at most).

## Next visits

The catalogue appears from IndexedDB before the network answers, then updates quietly. Pointing at or focusing a link downloads that page's code in advance. A topic opened from the full list is filled from that list at once.

## Offline

The service list, visited services and guides, the information pages and the emergency numbers work, in the three languages. The service worker keeps the code of these pages; their content comes from IndexedDB. A notice says that the connection is lost. Sending a request offline fails with a clear message; it is not queued, because a request that leaves hours later without the person knowing is worse.

## Errors

Reads are tried again twice, only for network failures and server errors. Writes are never repeated automatically; the form's submission id makes a manual second try safe. A failed section shows a "Try again" button in its place.

## Skeleton or spinner

Skeleton when content is loading for the first time. A label change inside the button ("Sending…") when a person's action is running. Nothing at all when cached content is on screen and refreshes. With reduced motion the sheen stops.

A reference image for the skeletons was mentioned in the brief but never received, so their look follows the design system.
