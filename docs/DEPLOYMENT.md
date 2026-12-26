# Deployment

Version 2.0 is on GitHub in the branch `m3ak-2.0` (pull request #101) and has not been deployed. The live site is still the first version. **For Render, follow [RENDER_DEPLOYMENT_PLAN](RENDER_DEPLOYMENT_PLAN.md);** this page covers what is true on any host.

## Read this before merging

`projet-m3-ak.vercel.app` updates when `main` changes on GitHub. A push to another branch creates a preview that asks for a Vercel login.

- **Do not merge 2.0 into `main` while the live site depends on it.** The preview deployments of 2.0 on Vercel failed, and there is no database there.
- **The `.backup` fix is merged.** The folder is no longer public on the live site.
- **Keep the version 1 files** until 2.0 is deployed and checked on its new host.

## Hosting

The app needs a Node 24 process that stays running, PostgreSQL, HTTPS, a step that migrates before each release, and database backups.

**Recommended: Render, on paid plans.** Configuration, costs and steps are in the [plan](RENDER_DEPLOYMENT_PLAN.md).

**Vercel** can [run Express](https://vercel.com/docs/frameworks/backend/express) as a function with a database elsewhere, but not this app as it is: it ignores `express.static`, so serving the site would need another setup, and the hourly clean-up would need a scheduled job.

**To check on the host:** the number of proxies in front (`TRUST_PROXY`). The plan explains how to measure it.

## Settings

All are explained in `backend/.env.example`. The server refuses to start if one is invalid and names it without printing its value.

| Variable | Production |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | The production database, in the host's secret store |
| `APP_ORIGIN` | The exact public address, `https://…`. If wrong, every form is refused. On Render, the `onrender.com` address is used when it is empty |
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
