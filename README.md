# M3AK

Moroccan public services, made clear: find a service, see what to prepare, send a request and follow it, in Arabic, French or English.

**Student prototype. Not an official government service: do not enter real ID numbers.**

The [live site](https://projet-m3-ak.vercel.app/) still shows version 1, a static prototype. This repository contains version 2, which is not deployed yet.

![Landing page](docs/images/landing.png)

| Services | Citizen's home |
|---|---|
| ![Services grouped by topic](docs/images/services.png) | ![Home page of a citizen with a request in progress](docs/images/dashboard.png) |

## What it does

- **Services:** 73 services in 16 topics, with search in three languages, what to prepare, the steps, and a label that says how far the content was checked
- **Guides and offers:** several procedures joined for one moment of life
- **Requests:** send one, follow its path, get a notification, cancel it
- **Nearby:** pharmacies, hospitals and offices on a map (OpenStreetMap)
- **Emergency:** numbers, first steps and a card to print, available offline
- **Trip planner, assistant, saved services, contact form**
- **Administration:** overview, requests, content, messages, accounts, blocked addresses
- Light and dark modes, Arabic right to left, phone to large screen, installable

Payments, appointments and email are not part of it. See the [report](docs/IMPLEMENTATION_REPORT.md) for what is and is not done.

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4 · Node 24, Express 5, Prisma 7, PostgreSQL · Vitest, Playwright, axe

## Run it on your computer

You need Node 24 or later and PostgreSQL.

```bash
npm ci
cp backend/.env.example backend/.env      # then set DATABASE_URL to an empty local database
npm run db:generate
npm run db:migrate
npm run db:seed
npm run build
npm run dev                               # http://localhost:3000
```

To work on the interface with instant reload, also run `npm run dev:frontend` and open http://localhost:5173.

Create an administrator (the password is asked for):

```bash
npm run admin:create -- admin@example.ma "Full Name"
```

## Check it

| Command | Checks |
|---|---|
| `npm run lint`, `npm run typecheck` | Code |
| `npm run test:frontend` | Interface |
| `npm run test:backend` | API and database |
| `npm run test:e2e` | The whole site in a browser. Needs `npm run build` and a seeded test database first |

The backend and browser tests need `NODE_ENV=test` and a `DATABASE_URL` for a local, migrated database with "test" in its name. **They delete its data**; the backend tests refuse any other database. Example in Git Bash:

```bash
export NODE_ENV=test DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/m3ak_test
npm run db:migrate && npm run test:backend
npm run db:seed && E2E_CHANNEL=msedge npm run test:e2e
```

## Documentation

Everything is in [docs/](docs/README.md): architecture, API, database, design system, security, deployment. Read [DEPLOYMENT](docs/DEPLOYMENT.md) before pushing to `main`: the live site updates from it.

The files `index.html`, `server.js`, `pages/`, `js/` and `assets/` at the root are version 1, kept until version 2 is deployed and checked.

## Author

**Hafid Karkouch**, [github.com/hfdkr](https://github.com/hfdkr)

All rights reserved. See [LICENSE](LICENSE).
