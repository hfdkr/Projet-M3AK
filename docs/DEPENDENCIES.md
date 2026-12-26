# Dependencies

One `package-lock.json` at the root covers the root project, `backend` and `frontend` (npm workspaces). Versions are exact, except `typescript` and `@testing-library/dom`. Install with `npm ci`.

## Three different GitHub features

| Feature | What it does | State |
|---|---|---|
| Dependabot **alerts** | Tells you that a dependency has a known vulnerability | Repository setting. **Not checked; turn it on by hand** |
| Dependabot **security updates** | Opens a pull request that fixes an alert | Repository setting. **Not checked; turn it on by hand** |
| Dependabot **version updates** | Opens pull requests for newer versions | Configured in `.github/dependabot.yml`. Starts when that file is on GitHub |

Turn on by hand in the repository's Settings, in the security section: dependency graph, Dependabot alerts, Dependabot security updates, secret scanning and push protection. In branch protection for `main`, require the two CI jobs (`frontend`, `backend-and-e2e`).

Version updates are weekly (Monday, 06:00 Casablanca), at most 5 open pull requests for npm and 3 for GitHub Actions. Packages that must move together (Prisma, React, Tailwind, TanStack) are grouped. TypeScript 6.1 and later are ignored until `typescript-eslint` supports them.

## Merging an update

Nothing is merged automatically.

1. Read the release notes; for a major version, read the migration guide.
2. Wait for both CI jobs to be green.
3. For `express`, `helmet`, `argon2`, `prisma` or `zod`: run the app and sign in, send a request, answer it as an administrator.
4. Merge one at a time. If something breaks, revert the merge commit and run `npm ci`.

## Known alerts

`npm audit` on 26 December 2026: 4 high, 0 critical. They are two vulnerabilities; the other two entries are the packages that bring them in.

| Entry | Installed | Why it is listed | Advisory | Fixed in |
|---|---|---|---|---|
| `effect` | 3.20.0 | Slow regular expression (denial of service) in `Schema.TemplateLiteral` | [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw), CVE-2026-121707 | 3.22.1 |
| `mysql2` | 3.24.4 | SQL injection when a MySQL server uses the `NO_BACKSLASH_ESCAPES` mode | [GHSA-f763-mv98-7rv9](https://github.com/advisories/GHSA-f763-mv98-7rv9), CVE-2026-139877 | 3.25.0 |
| `@prisma/config` | 7.10.1 | Requires `effect` 3.20.0 exactly | | |
| `prisma` | 7.10.1 | Requires `@prisma/config` and `mysql2` 3.24.4 exactly | | |

`@prisma/client` and `@prisma/adapter-pg`, which the server uses, are not affected.

### Where they are present

`prisma` is a normal dependency of the backend, not a development one, because the host needs it to run migrations. **So the vulnerable packages are installed in production too.** The packages actually loaded were recorded while the server, `migrate status` and `validate` ran:

| Where | Installed | `effect` | `mysql2` |
|---|---|---|---|
| Development and CI: Prisma commands | Yes | Loaded | Not loaded |
| Production, while migrating (`npm run db:migrate`) | Yes | Loaded | Not loaded |
| Production, the running server | Yes | Not loaded | Not loaded |

### Assessment

- **`effect`:** the flaw needs a `TemplateLiteral` schema and hostile text. `@prisma/config` has no such schema, and it reads only our own configuration. No way to reach the flaw was found.
- **`mysql2`:** the Prisma command imports it only to open a MySQL database in Prisma Studio. M3AK uses PostgreSQL only. No way to reach the flaw was found.
- The practical risk is low, not zero: a later change could load the code, and standing alerts hide new ones. **Fix this before deployment.**

### Fix, tested but not applied

There is no need to wait for Prisma. npm `overrides` in the root `package.json` can install patched versions under Prisma 7.10.1:

```json
"overrides": { "effect": "3.22.6", "mysql2": "3.27.0" }
```

Tested in a separate copy of the project: with these two versions, `npm ci` reported 0 vulnerabilities, the migration ran on empty databases and the 50 backend tests passed.

- npm ignores new overrides for versions that are already locked, so the lockfile has to be generated again. In the trial that also moved one test-only package by a patch version (`lru-cache` under `jsdom`) and dropped `named-placeholders`, which `mysql2` no longer needs.
- `npm ls` then reports both packages as "invalid", because Prisma asks for other exact versions. Installing works; a script that relies on `npm ls` would fail.
- Prisma has not tested this combination. It needs the owner's approval, and the overrides must be removed when Prisma is upgraded.

Other options: `npm audit fix --force` installs `prisma` 8 while `@prisma/client` 8 is not published, and the two must match. Moving `prisma` to the development dependencies keeps it off the server, but then migrations must run from somewhere else.

Until this is fixed, CI shows high findings without failing, and fails on critical ones. Afterwards, remove `continue-on-error` from `.github/workflows/ci.yml`.

## Why each package

**Backend.** `express` (HTTP), `helmet` (security headers), `zod` (input rules), `@prisma/client` + `@prisma/adapter-pg` + `prisma` (database and migrations), `@node-rs/argon2` (password hashes), `@anthropic-ai/sdk` (assistant; used only with a key). Test: `supertest`.

**Frontend.** `react`, `react-dom`, `react-router`; `@tanstack/react-query` with its persistence package and `idb-keyval` (data and catalogue cache); `gsap` (landing page scroll) and `three` (landing page relief), both loaded separately and late; `leaflet` (map, only on the Nearby page); two `@fontsource-variable` fonts, Reem Kufi and Readex Pro (served from the site instead of Google). Build: `vite`, `typescript`, `tailwindcss`. Test: `vitest`, `jsdom`, Testing Library.

**Root.** `eslint` and plugins, `@playwright/test`, `@axe-core/playwright`.

Removed on 26 December 2026: `lenis`, because the page keeps the browser's own scrolling, and the two fonts used before.

Not used, on purpose: an icon package (icons are drawn in `Icon.tsx`), a component library, a form library, a rate-limit package (counters must be shared and must tell password mistakes from abuse) and Redis.
