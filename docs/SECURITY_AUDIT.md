# Security audit

Scope: the old static site and the new application, reviewed during development with AI assistance and automated tests on 25–26 December 2026. No independent penetration test was made, so this document does not say that M3AK is "secure"; it says what was found, what was done and how that was checked.

## Findings

| # | Severity | Component | Problem and risk | Fix | How it was checked |
|---|---|---|---|---|---|
| 1 | Critical | Old `js/session.js`, `login.js` | Sign-in was simulated in `localStorage`: any password worked, and anyone could give themselves a session | Real accounts, Argon2id hashes, server-side sessions, HttpOnly cookie | `auth.test.js`; e2e sign-in, sign-out in every tab, password change |
| 2 | Critical | Old pages | Access was decided by the page, so every page could be opened by anyone | Each API route checks the session, the role and the owner | Tests that a citizen gets 404 for someone else's request and 403 for administration |
| 3 | High | Live site | The folder `/.backup/` and the server code `/server.js` are public. The backup holds only earlier versions of public pages, without secrets or personal data, but the next one might | Branch `fix/remove-public-backup` removes the folder. `server.js` holds no secret and stays with version 1; the 2.0 server only serves the built site | **Still open on the live site until that branch is merged.** See below |
| 4 | High | Old pages | Scripts loaded from other sites at run time (Tailwind CDN, Leaflet), with no content security policy | Everything is built and served from the site; strict CSP without inline scripts | e2e fails on any console error, including CSP violations |
| 5 | High | API | Password guessing | 8 tries per account and address, 100 per address, in 15 minutes; then only sign-in answers 429. The owner elsewhere is not affected and the account is never locked | `security.test.js` |
| 6 | High | API | Request floods, scanners, mass registration | Counters per address; temporary block of 15 minutes, doubling up to 24 hours; review and release page for administrators | `security.test.js`, including spoofed `X-Forwarded-For` |
| 7 | Medium | API | Cross-site requests (CSRF) | `SameSite=Lax`, exact `Origin` check, JSON only | Tests with a foreign, missing and wrong `Origin` |
| 8 | Medium | API | Finding out which emails have an account by timing or message at sign-in | Same answer, and a hash is always computed | `auth.test.js` checks the answer; the timing was not measured |
| 9 | Medium | Catalogue admin | An `officialUrl` such as `javascript:…` would run on a citizen's page | http(s) only, checked by the API and the database | `requests.test.js`, `database.test.js` |
| 10 | Medium | Requests | Double submission, or two administrators deciding at once | Unique submission id; the status is part of the update condition | Tests with simultaneous requests |
| 11 | Medium | Browser caches | One person's data shown to the next on a shared computer | API answers `no-store`; private data stays in memory and is dropped at sign-out; only the public catalogue is kept | e2e "two people on one browser never see each other's data" |
| 13 | Medium | Contact form | Open to everyone, so open to spam | 5 messages per hour and address, strict fields, read only by administrators | `content.test.js` |
| 14 | Medium | Suspended account | A session opened before the suspension could go on | Suspending ends every session at once; administrators cannot be suspended | `content.test.js` |
| 15 | Medium | Emergency card, position, viewed services | Health and location data | The card is never stored or sent. The position is asked only on a press, blurred, and sent only to OpenStreetMap. Views are counted without any identity; the personal list stays in the tab | e2e checks the card; code review for the rest |
| 12 | High (advisory), low in practice | `prisma` 7.10.1 with `effect` and `mysql2` | `npm audit`: 4 high alerts. The packages are installed in production, but the running server loads neither | **Open.** Patched versions work in a copy and wait for approval. See [DEPENDENCIES](DEPENDENCIES.md) | Loaded packages recorded in the server and in Prisma commands |

SQL injection: every query goes through Prisma with parameters. Cross-site scripting: React escapes text and there is no `dangerouslySetInnerHTML`.

## Address protection in detail

`backend/src/modules/security/`. Limits are per 15 minutes and can be changed in `backend/.env`.

| Rule | Limit | Over the limit |
|---|---|---|
| Whole API | 3000 | Address blocked |
| Registration | 10 | Address blocked |
| Assistant | 40 | Address blocked |
| Requests the site never sends (bad origin, broken JSON, unknown endpoint, access denied) | 10 | Address blocked |
| Search | 300 | Only search answers 429 |
| Administration | 1000 | Only administration answers 429 |
| Service views | 300 | Only the counter answers 429 |
| Contact form | 5 per hour | Only the form answers 429 |
| Sign-in | 8 per account and address, 100 per address | Only sign-in answers 429 |
| New requests | 20 per hour per person | Only sending answers 429 |

- **Blocks are always temporary.** They end by themselves. An administrator can end one in Administration → Security, or, if locked out, with `npm run ip:unblock -w backend -- <address>`.
- **Accounts are not touched.** A blocked address says nothing about the person.
- **Shared addresses.** Mobile operators and universities put many people behind one IPv4 address. The general limit is high for that reason; the registration limit (10) is the one to raise first if a school uses the site.
- **IPv6** is counted per /64 network, because one subscriber can change address freely inside it.
- **Real client address.** `X-Forwarded-For` is ignored unless `TRUST_PROXY` says how many proxies are in front. Set it to the exact number: too high lets clients invent addresses, too low blocks everyone at once.
- **Several instances.** Counters and blocks are in PostgreSQL. The busiest counters are sent in small batches, so a limit can be passed by a few requests, and other instances learn about a block within 5 seconds.
- **Not a DDoS protection.** This stops one abusive client. A large attack must be stopped before the server, by a CDN or web application firewall. None is set up.

Events store the type, address, method, path and rule name. Bodies, emails, passwords and tokens are never written to events or logs.

## Where the backup can still be read

Checked on 26 December 2026. Commit `4e50e40` of 25 December added the two files; no other commit did.

| Place | Public? | How to close it |
|---|---|---|
| Live site, `projet-m3-ak.vercel.app/.backup/…` | Yes | Merge the fix |
| GitHub, `main` branch | Yes | Merge the fix |
| GitHub, commit `4e50e40` in the history | Yes, also after the merge | Only by rewriting the history or making the repository private |
| Vercel's separate address for a deployment | The three tried, including the current one, ask for a login | Delete old deployments in Vercel if wanted |
| GitHub Pages | No: switched off | |
| Forks, Internet Archive | None found | |

**Recommendation: do not rewrite the history.** The backup is 28 earlier copies of files that are public anyway, plus the matching patch. A search for keys, tokens, passwords, database addresses, real email addresses and computer paths found none. A search for keys in the history of every branch found only the placeholders in example settings. Rewriting would break clones and pull requests to hide nothing. If a secret is ever found in it, replace the secret first: someone may already have a copy.

## Outside services

| Service | When | What it receives |
|---|---|---|
| OpenStreetMap map images and Overpass search | On the Nearby page | The visitor's IP address, the area shown, the kind of place |
| Google Maps | Only when a link is pressed | The trip or the search |
| Anthropic | Only if the owner sets a key | The question typed in the assistant |

The content security policy names the two OpenStreetMap addresses and no other outside address.

## Not done

- No password reset by email (needs an email provider), no email verification and no second factor. Administrators should have a second factor before real use.
- Registration says when an email is already used (`EMAIL_TAKEN`). Hiding it needs email verification; registration is limited to 10 per address instead.
- If the counters cannot reach the database the API cannot work either (503), so there is no unprotected mode; the block list keeps its last known state.
- No independent review, no load test and no monitoring or alerting.
- No legal review under law 09-08 on personal data. The site says that it is a student prototype and asks people not to enter real ID numbers.

## Before a production launch

HTTPS, `NODE_ENV=production`, exact `APP_ORIGIN` and `TRUST_PROXY`; a database account limited to this database; secrets in the host's secret store; scheduled backups; a CDN or firewall; GitHub secret scanning and Dependabot security updates turned on.
