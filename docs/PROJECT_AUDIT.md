# Audit of the first version

State of the project before the 2.0 work (commit `4e50e40`, the version on the live site), December 2026.

## What it was

A static prototype: 22 HTML pages (about 970 kB), 13 scripts, translations in the browser, and a small `server.js` for the assistant. No database and no accounts. The care put into languages, dark mode and mobile layout was real and shaped the new version.

## Findings

| Area | Finding | In 2.0 |
|---|---|---|
| Security | Sign-in kept in `localStorage`, any password accepted, every page open | Real accounts and access checks |
| Security | The host publishes files that are not pages, including `.backup/` and `server.js` | New server publishes only the build. **Live site not changed yet** |
| Honesty | Payments, appointments, SOS and personal data looked real but were invented | Removed. A banner says that it is a student prototype |
| Navigation | Sidebar of icons repeated on 13 pages, labels only on hover; My Space, Home and Compte overlapped | Top bar and phone tabs; one dashboard |
| Maintenance | Header, sidebar and footer copied in every page | Shared components |
| Performance | Tailwind compiled in the visitor's browser on every page; fonts and maps from other sites. Lighthouse phone score 54 on the live landing page | 96–97 |
| Accessibility | Low contrast and heading-order faults reported by Lighthouse (94) | 100 on the measured pages; axe has no findings on the tested pages |
| Tests | None | 84 automated tests |
| Dependencies | No update process | Dependabot and CI files, active once pushed |

Details: [SECURITY_AUDIT](SECURITY_AUDIT.md), [REACT_MIGRATION_REPORT](REACT_MIGRATION_REPORT.md), [ENGINEERING_QUALITY_REPORT](ENGINEERING_QUALITY_REPORT.md).
