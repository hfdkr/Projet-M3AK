# Deployment

Version 2.0 is on the local branch `m3ak-2.0`. It has not been pushed or deployed. The live site is still the first version.

## Read this before pushing

`projet-m3-ak.vercel.app` updates when `main` changes on GitHub. A push to another branch creates a preview that asks for a Vercel login.

- **Do not merge 2.0 into `main` while the live site depends on it.** Vercel would treat the project differently, and there is no database there. This was not tried.
- **Merge `fix/remove-public-backup` first.** It removes `.backup/` from the live site and changes nothing else that visitors see. See [SECURITY_AUDIT](SECURITY_AUDIT.md).
- **Keep the version 1 files** until 2.0 is deployed and checked on its new host.

## Hosting

The app needs a Node 24 process that stays running, PostgreSQL, HTTPS, a step that migrates before each release, and database backups.

**Recommended: Render, on paid plans.** This comes from its documentation, read on 26 December 2026. No account was opened and nothing was tried there.

| Need | Render |
|---|---|
| Node 24 | [Supported](https://render.com/docs/node-version). Fix the version with `NODE_VERSION` |
| PostgreSQL | [Versions 13 to 19](https://render.com/docs/postgresql-upgrading). Use 18, the version CI is set up for |
| HTTPS | [Included](https://render.com/docs/web-services) |
| Migration before release | [Pre-deploy command](https://render.com/docs/deploys), on paid services. If it fails, the old version stays online |
| Stopping cleanly | Sends `SIGTERM`, which the server handles |
| Backups | [Continuous, back to 3 or 7 days](https://render.com/docs/postgresql-backups), on paid databases |

**The [free plan](https://render.com/docs/free) is only for a demonstration.** The site sleeps after 15 minutes without visitors, the database expires 30 days after creation (then 14 days of grace), and there are no backups, shell or pre-deploy command.

**Vercel** can [run Express](https://vercel.com/docs/frameworks/backend/express) as a function with a database elsewhere, but not this app as it is: it ignores `express.static`, so serving the site would need another setup, and the hourly clean-up would need a scheduled job.

**To check on the host:** the number of proxies in front (`TRUST_PROXY`). The Render pages read do not say.

## Settings

All are explained in `backend/.env.example`. The server refuses to start if one is invalid and names it without printing its value.

| Variable | Production |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | The production database, in the host's secret store |
| `APP_ORIGIN` | The exact public address, `https://…`. If wrong, every form is refused |
| `TRUST_PROXY` | The exact number of proxies in front. If too low, all visitors share one address and can be blocked together |
| `PORT` | Usually set by the host |
| `ANTHROPIC_API_KEY` | Optional. Without it the assistant uses built-in answers |

## Steps

```bash
npm ci
npm run db:generate
npm run build                 # frontend/dist
npm run db:migrate            # after a backup
npm run db:seed               # first time: the catalogue. Can be repeated
npm run admin:create -- admin@example.ma "Full Name"
npm start
```

The build needs the development packages: if the host sets `NODE_ENV=production` before installing, use `npm ci --include=dev`.

## After each deployment

1. `GET /api/v1/health` answers `ok`. Use it as the host's health check.
2. Create an account, send a request, answer it as an administrator, sign out.
3. In Administration → Security, check that events show real visitor addresses and not the proxy's. If not, fix `TRUST_PROXY`.
4. Run Lighthouse on the public address.

**Going back:** deploy the previous version. Migrations are written to be additive, so the old version should keep working; if data was damaged, restore the backup into a new database.

Logs are JSON lines on standard output, without personal data. No monitoring or alerting is set up.
