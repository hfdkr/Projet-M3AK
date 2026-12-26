# M3AK 2.0: final report

> Describes 2.0 as committed on 25 December 2026 (`da467d1`). Later work: [IMPLEMENTATION_REPORT](IMPLEMENTATION_REPORT.md).

26 December 2026. Version 2.0 is on the local branch `m3ak-2.0`. It has not been pushed or deployed.

## Built and tested

- Accounts: registration, sign-in, sign-out in every tab, password change, profile
- Catalogue of 8 topics and 29 services in English, French and Arabic, with search
- Requests: send, follow, cancel; administrators review them with a full history
- Administration of requests, services and topics, list of accounts, security page
- Protection against password guessing and abusive addresses, with review and release
- New design with light and dark modes, right-to-left Arabic, phone to desktop
- Catalogue available at once on return visits; emergency numbers offline
- Database migration, repeatable seed, backup and restore

Results: 50 backend, 11 frontend and 23 browser tests pass. See [ENGINEERING_QUALITY_REPORT](ENGINEERING_QUALITY_REPORT.md).

## Built, not fully tested

- **CI and Dependabot files:** valid syntax, never run on GitHub.
- **Assistant with a real key:** only the built-in answers were tested.
- **Production mode:** started and checked locally (HSTS, secure cookie, refusal of a wrong address), but not on a real host behind a proxy.
- **Browsers:** only Edge. Not Firefox, Safari or a physical phone.
- **Screen readers:** not tried; only automatic checks and keyboard use.
- **French and Arabic texts:** not read by a native speaker.
- **Service information** (requirements, steps, official links): indicative; must be checked with the administrations.

## Not built

- Password reset by email, email verification, second factor
- Payments, appointments, document upload, notifications
- Account deletion and a rule for how long data is kept
- Load tests, monitoring, scheduled backups
- Pre-rendered public pages; the simulated phone LCP is 2.7–2.8 s for a 2.5 s target

## Needs an account or a key

| Feature | Needs |
|---|---|
| Deployment | A Node host and a PostgreSQL database |
| Generated assistant answers | An Anthropic API key |
| Password reset | An email provider |
| Large-attack protection | A CDN or firewall |

## Next steps for the owner

1. **Merge `fix/remove-public-backup`** to take the backup off the live site.
2. **Decide on the patched packages** for the 4 high alerts: [DEPENDENCIES](DEPENDENCIES.md).
3. **Choose a host**, then try 2.0 there with a test database: [DEPLOYMENT](DEPLOYMENT.md).
4. **Turn on the GitHub settings** listed in [DEPENDENCIES](DEPENDENCIES.md).

Decided on 26 December 2026: the version 1 files stay until 2.0 is deployed and checked on its new host.
