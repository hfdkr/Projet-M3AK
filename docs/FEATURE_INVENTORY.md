# Feature inventory

What the site does on 26 December 2026. "Tested" names the kind of automatic test: **B** backend, **F** interface, **E** browser. The comparison with version 1 at the start of this work is in [V1_V2_COMPARISON](V1_V2_COMPARISON.md).

## Public

| Feature | Address (after `/ar`, `/fr` or `/en`) | Tested | New |
|---|---|---|---|
| Landing page with live search | `/` | E | Redesigned |
| Catalogue: topics, search, filters "online" and "checked" | `/services` | B, E | Filters, 44 services |
| Suggestions while typing, with the keyboard | everywhere there is a search | E | New |
| Service page: audience, documents, steps, cost, contact, label, sources, related services | `/services/:slug` | B, E | Mostly new |
| Guides and offers | `/guides`, `/guides/:slug` | B, E | New |
| Nearby places on a map | `/nearby` | F, E | New |
| Trip planner, from your position too | `/transport` | E (display) | Position new |
| Emergency numbers, first steps, printable card | `/emergency` | E | Card new |
| Assistant, with links to services | `/assistant` | B, E | Links new |
| Help, contact form | `/help`, `/contact` | B, E | Contact new |
| How it works, about, data, privacy, terms | same names | E (display) | New |
| Installation as an app, offline reading | | E | New |

## Citizen

| Feature | Address | Tested | New |
|---|---|---|---|
| Account, welcome, profile, password | `/signup`, `/welcome`, `/profile` | B, E | |
| Dashboard: latest request, saved and recent services | `/dashboard` | B, F, E | Lists new |
| Send, follow and cancel a request | `/requests` | B, F, E | |
| Notifications for each decision | `/notifications` | B, E | New |
| Saved services, on every device | `/saved` | B, E | New |

## Administrator

| Feature | Address | Tested | New |
|---|---|---|---|
| Overview: what waits, latest changes, state of the content | `/admin` | B, E | New |
| Requests | `/admin/requests` | B, E | |
| Services, topics | `/admin/services`, `/admin/categories` | B, E | Sources, label, cost, conditions |
| Guides and offers | `/admin/articles` | B, E | New |
| Messages | `/admin/messages` | B, E | New |
| Accounts: search, suspend, restore | `/admin/users` | B, E | New |
| Blocked addresses, security events | `/admin/security` | B, E | |

## Restored from version 1

- **Services:** civil status archive, local authority registration, public gatherings, civil protection, Muhafadati, university pre-registration, Massar, baccalaureate certificate, remote consultation, utility bills, government fees, traffic fines, vehicle insurance, subscriptions.
- **Functions:** map of nearby hospitals, pharmacies and police; medical card (now printed, never stored); start from my position; contact form (now real); notifications (now real).

## Not restored, on purpose

| Version 1 | Why |
|---|---|
| Wallet, balances, receipts, payment | Invented amounts, no payment provider |
| SOS button | It contacted nobody |
| Digital identity card, national ID at sign-up | Imitated an official document; data the site does not need |
| Job offers, doctors, academic calendar, appointments, activity chart | Sample data shown as real. The pages now lead to the official websites |
| Live bus lines | Invented positions |
| Live chat, two-step sign-in, Google sign-in | Buttons without a function |
| Address and country in the profile | Not used by anything |

## Choices worth knowing

- "Most opened" shows only from four services counted by the site itself; before that the page says "For example".
- Recently viewed services live in the tab and disappear with it: they can reveal health or family matters. For the same reason there is no search history.
