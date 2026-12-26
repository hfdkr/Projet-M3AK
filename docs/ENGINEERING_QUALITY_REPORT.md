# Quality report

> Describes 2.0 as committed on 25 December 2026 (`da467d1`). Later work: [IMPLEMENTATION_REPORT](IMPLEMENTATION_REPORT.md).

Measured on 26 December 2026 on one Windows 11 computer: Node 24.15, PostgreSQL 19, Edge. The server and database ran on the same machine, so real network delays to a host are **not** included. Measure again after deployment.

## Checks

| Check | Result |
|---|---|
| ESLint, TypeScript | No findings |
| Backend tests, against a real PostgreSQL | 50 of 50 |
| Frontend tests | 11 of 11 |
| Browser tests (Playwright, Edge) | 23 of 23 |
| `npm audit` | 0 critical, 4 high in a development tool ([why](DEPENDENCIES.md)) |
| Backup and restore drill | Restored data identical |
| CI workflow | Written, syntax checked. **Never run**, since nothing was pushed |

The browser tests cover registration to answered request, administration, two people on one browser, sign-out across tabs, password change, offline use, failed loads, double clicks, old addresses, keyboard use, sideways scrolling from 320 to 1920 px, and axe (WCAG 2.2 A and AA rules) in English, French and Arabic, light and dark.

Automatic tools find only part of accessibility problems. Nobody has tested with a screen reader yet. Coverage was not measured, and Firefox and Safari were not tested.

## Speed

Targets: Lighthouse 90 or more, LCP 2.5 s, INP 200 ms, CLS 0.1.

**Lighthouse 13.9.1, phone settings** (2 runs of the landing page and catalogue, 1 of the others):

| Page | Performance | Accessibility | Best practices | SEO | LCP (simulated) | CLS |
|---|---|---|---|---|---|---|
| Landing | 96 | 100 | 100 | 100 | 2.7–2.8 s | 0.001 |
| Services | 96 | 100 | 100 | 100 | 2.8 s | ≤ 0.001 |
| One service | 97 | 100 | 100 | 100 | 2.5 s | 0 |
| Landing, desktop settings | 100 | 100 | 100 | 100 | 0.6 s | 0 |
| Old live landing page, over the internet | 54 | 94 | 92 | 91 | 10.8 s | 0.069 |

The old page was measured on the live site and the new ones locally, so the two are not a strict comparison. The one under equal conditions is in the [migration report](REACT_MIGRATION_REPORT.md).

**Real throttling** (processor 4 times slower, 1.6 Mbit/s, 150 ms; median of 3):

| Page | LCP | CLS | Reaction to a first tap |
|---|---|---|---|
| Landing | 1.8 s | 0.001 | 56 ms |
| Services | 1.7 s | 0.001 | 56 ms |
| Sign in | 1.7 s | 0 | 40 ms |

**Verdict.** The Lighthouse, CLS and tap targets are met. LCP is met with real throttling but **missed by 0.2–0.3 s in Lighthouse's stricter simulation** of the landing page and catalogue. The reason is that text appears after about 120 kB of scripts; pre-rendering the public pages would fix it. INP is properly a figure from real visitors; one tap in a test is only an indication.

## Size

Main script 75 kB compressed with gzip, plus a 44 kB shared file; styles 10 kB; one font of 35 kB (Arabic fonts load when Arabic text is shown). The scroll effects (51 kB) load only on the landing page. The server sends Brotli copies, which are smaller.

## Not measured

Load with many simultaneous users, behaviour on a real host, and long-term stability.
