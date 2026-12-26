# Render deployment plan

How to put M3AK 2.0 online on [Render](https://render.com). Prepared and rehearsed locally on 26 December 2026. **Nothing has been deployed, no Render account was used, and no money was spent.**

The configuration is [render.yaml](../render.yaml). It has no effect until someone creates a Blueprint from it in the Render Dashboard.

## Architecture

```mermaid
flowchart LR
  V[Visitor] -->|HTTPS| P[Render's proxies]
  P --> W["m3ak-production<br/>Node 24: site and API"]
  W -->|private network| D[("m3ak-production-db<br/>PostgreSQL 18")]
  V -.->|Nearby page| O[OpenStreetMap]
```

| Part | Where | Why |
|---|---|---|
| Frontend | Built into `frontend/dist`, served by the backend | See below |
| Backend | One web service, Frankfurt | The region closest to Morocco |
| Database | One paid PostgreSQL, same region | Not reachable from the internet |

**One service, not two.** The site calls the API at `/api/v1` on its own address. Browsers treat two `onrender.com` addresses as two different sites, so with a separate frontend they would not send the sign-in cookie. One address also means that no CORS permission is needed, and none is given.

## What each setting does

| Setting | Value | Reason |
|---|---|---|
| Build | `npm ci --include=dev && npm run db:generate && npm run build` | The build needs development packages, which npm skips in production mode |
| Before each release | `npm run db:release` | Checks the target, then applies migrations. If it fails, the version online stays online |
| Once, after the first release | `npm run db:seed` | Loads the catalogue. Safe to repeat: it never overwrites an edit |
| Start | `node --max-old-space-size=256 backend/src/server.js` | Stops cleanly, and stays within the memory of the plan |
| Health check | `/api/v1/health` | Also asks the database |
| Automatic deployment | Off | A push never changes the live site |
| Node | 24.24.0 | Render's default is now 26, which was not tested |

## Costs

[Prices](https://render.com/pricing) read on 26 December 2026, before tax:

| Item | Plan | Per month |
|---|---|---|
| Workspace | Hobby | $0 |
| Web service | `0.5c-512mb` | $7 |
| PostgreSQL | `0.1c-256mb` | $6 |
| Database disk | 5 GB at $0.30 | $1.50 |
| **Total** | | **$14.50** |

- **Included:** 5 GB of traffic and 500 build minutes a month. Extra traffic costs $0.15 per GB.
- **The disk grows by itself** at 90 % full, because Render suspends a database whose disk is full. It cannot shrink again, so growth raises the bill.
- **Next step up** if the site becomes slow: database `0.5c-1g`, $19 instead of $6.

**Why not free?** A free database stops after 30 days, is deleted 14 days later, and has no backups. A free web service sleeps after 15 minutes and cannot run the migration step.

## Environment variables

| Variable | Set by | Secret | Value |
|---|---|---|---|
| `DATABASE_URL` | Render, from the database | **Yes** | Never copy it into a file, a message or a screenshot |
| `NODE_ENV` | `render.yaml` | No | `production` |
| `NODE_VERSION` | `render.yaml` | No | `24.24.0` |
| `TRUST_PROXY` | `render.yaml` | No | `1` for now. **Must be measured: step 6** |
| `PORT`, `RENDER_EXTERNAL_URL` | Render | No | The second is the public address, used when `APP_ORIGIN` is empty |
| `APP_ORIGIN` | You, only with a custom domain | No | `https://your-domain` |
| `ANTHROPIC_API_KEY` | You, only for the AI assistant | **Yes** | Without it the assistant gives built-in answers. With it, each question costs money |

M3AK has no other secret: sessions are random tokens kept as hashes in the database. All other settings have safe defaults, listed in [backend/.env.example](../backend/.env.example).

## Migrations

`npm run db:release` runs two things:

1. **A lock.** It stops unless the address names the database `m3ak_production` (Render may add a suffix). `m3ak_dev`, `boutique_db` and every other name are refused.
2. **`prisma migrate deploy`.** It applies only new migrations, never resets, and refuses a database that already holds another project's tables.

Render fills in the address from the new database it creates, so the command never knows your local databases. On your computer, keep using `db:migrate`.

**Rules for future migrations**

- Only add. The old version still runs while the new one starts, and you may need to go back to it.
- Start the SQL file with `BEGIN;` and end it with `COMMIT;`. The rehearsal showed that without this, a migration that fails half-way leaves its first part in place, and that with it nothing is left. The log then shows only "current transaction is aborted": run the SQL on a local copy to see the real error.
- Never edit a migration that has already run.

**If a migration fails,** the site stays on the old version and later releases stop with error `P3009`. Read the log, repair what was left, then use [`prisma migrate resolve`](https://www.prisma.io/docs/cli/migrate/resolve) from the service's Shell. If data was damaged, restore first.

## Steps to go online

Each step needs your decision. Steps 1 and 3 publish code or cost money.

1. **Push** the branch `m3ak-2.0`, with `render.yaml` in it. Render reads it from GitHub. The pull request does not have to be merged.
2. **Create a Render account** and connect only this GitHub repository.
3. **Create the Blueprint:** New, Blueprint, this repository, branch `m3ak-2.0`. Before you confirm:
   - it must announce **two new** resources, `m3ak-production` and `m3ak-production-db`. Stop if it says that one already exists, because Render would then change that one;
   - check the price shown.
4. **Turn off Auto Sync** in the Blueprint's settings, so that a push cannot change the resources.
5. **Check the first release:** the log says "Release target accepted", then "All migrations have been successfully applied". `/api/v1/health` answers `ok`, and Services shows 73 services.
6. **Measure `TRUST_PROXY`.** See below. Do this before you share the address.
7. **Create the administrator** in the service's Shell. The password is visible while you type:
   ```bash
   npm run admin:create -- you@example.com "Your Name"
   ```
8. **Test by hand:** create an account, send a request, answer it as an administrator, sign out.
9. **Practise a restore once** (below), before real people use the site.

### Measuring `TRUST_PROXY`

Render does not document how many proxies stand in front of a service. A number that is too low makes all visitors look like one address, and they can be blocked together. A number that is too high lets anyone fake their address.

1. Send a wrong sign-in with a made-up address, with your own address of the site:
   ```bash
   curl -X POST https://YOUR-SITE.onrender.com/api/v1/auth/login \
     -H "Origin: https://YOUR-SITE.onrender.com" -H "Content-Type: application/json" \
     -H "X-Forwarded-For: 203.0.113.9" \
     -d '{"email":"nobody@example.com","password":"a wrong password"}'
   ```
   In PowerShell, write `curl.exe`, or use Git Bash.
2. Open Administration, Security, and read the address of the newest event.

| The event shows | Meaning | Do |
|---|---|---|
| Your own public address | Correct | Keep the number |
| Another address | Too low | Raise by 1 and repeat |
| `203.0.113.9` | Too high | Lower by 1 and repeat |

An IPv6 address is shown shortened, ending in `::/64`. Change the number in the Dashboard, then write the same number in `render.yaml`, or a later sync puts the old one back.

### Custom domain, later

Add the domain in Render, set `APP_ORIGIN` to it, and add `renderSubdomainPolicy: disabled` to the service. Without the last point, forms on the old `onrender.com` address are refused. The site also tells browsers to use HTTPS for a year on the domain **and all its subdomains**, so check that every subdomain has HTTPS first.

## Backups and going back

- **Continuous backups:** the last 3 days on the Hobby workspace, 7 on Pro. A restore creates a **new** database; point the service to it after checking. Its name must still start with `m3ak_production`.
- **Exports:** made from the Dashboard and kept 7 days. Download one before each release that has a migration, and store it safely: it holds personal data.
- **Going back:** use Rollback on the service. It changes the code, not the database, which is why migrations only add.

## Limits

- One small instance: a restart or an outage in the region stops the site.
- Traffic between the service and the database stays on Render's private network and is not encrypted there.
- The app uses the database owner's account, because a Blueprint creates only that one. A more limited account can be added later.
- Render already filters large attacks (through Cloudflare). M3AK's own limits stop single abusive clients.
- **Personal data would be stored in Germany.** Before real people use the site, check law 09-08 and the CNDP's rules on transfers abroad.
- No monitoring beyond Render's emails, and no password reset by email.

## What was tested

On Linux with Node 24.24.0 and PostgreSQL 18, using the commands of `render.yaml` and only the variables Render provides:

| Check | Result |
|---|---|
| `render.yaml` against Render's published schema | Valid; a wrong plan is refused |
| Build in a clean copy | 19 s |
| Migration: new database, second release, upgrade with existing data | Correct, data kept |
| Migration: databases called `m3ak_dev` and `boutique_db` (empty stand-ins), another project's tables | Refused, unchanged |
| Migration that breaks half-way | Release stops, earlier data kept. With `BEGIN`/`COMMIT`, nothing is left behind and the repaired migration then runs |
| Start, health check, pages, compression, security headers | Correct |
| Sign-up, request, administration in Chromium over HTTPS | Correct |
| Another site, or the same name without HTTPS, sending a form | Refused |
| Behind 1, 2 and 3 proxies | Only the exact `TRUST_PROXY` shows the visitor |
| Memory under constant load | 307 MB at most; 449 MB without the limit |
| Stop signal, database lost and back | Clean; no restart needed |

**Not tested:** Render itself, its real number of proxies, its speed with half a processor, a restore there, a custom domain, and real traffic. Render's own validator needs an account.

## Sources

Render documentation read on 26 December 2026: [Blueprint reference](https://render.com/docs/blueprint-spec), [deploys](https://render.com/docs/deploys), [health checks](https://render.com/docs/health-checks), [Node version](https://render.com/docs/node-version), [variables](https://render.com/docs/environment-variables), [PostgreSQL](https://render.com/docs/postgresql-creating-connecting), [backups](https://render.com/docs/postgresql-backups), [free plan](https://render.com/docs/free), [pricing](https://render.com/pricing). For addresses treated as separate sites: the [Public Suffix List](https://publicsuffix.org/list/).
