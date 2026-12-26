# M3AK V1 and 2.0: feature comparison

Compared: V1 (`index.html`, `pages/`, `js/`) with 2.0 at commit `da467d1`. **The restoration was done afterwards: see [FEATURE_INVENTORY](FEATURE_INVENTORY.md).** The text below describes the state before it.

"Demo" means the V1 button only showed a message. "Sample" means V1 showed invented data.

## Why Health, Education and Jobs looked missing

They are in 2.0, but the local database `m3ak_dev` is empty: 0 categories and 0 services. The migration was applied; `npm run db:seed` was never run.

| Possible cause | Result |
|---|---|
| Missing seed data | **Yes.** The same empty pages appear with any database that is migrated but not seeded |
| Frontend filtering | No. With seed data, all 29 services appear in English, French and Arabic |
| API | No. It returns exactly what the database holds |
| Removal | Not for these three topics, but some services inside them were left out (below) |

The page also says "No service matches your search" when the catalogue is empty, which is misleading.

With seed data, 2.0 has 8 topics and 29 services: civil registry 6, identity and travel 3, housing 4, education 4, employment 3, health 4, taxes 3, driving and transport 2.

**Not every V1 service was migrated.** `REACT_MIGRATION_REPORT.md` should have listed the missing ones and did not.

## 1. Preserved

| Area | In 2.0 |
|---|---|
| Civil registry | Birth, marriage, residence and death certificates, family booklet, name change |
| Interior | CNIE and its renewal, passport, residence permits |
| Housing | Daam Sakane, ownership certificate, building permit, lease |
| Education | School enrolment, degree equivalence, vocational training, Minhaty |
| Health | Medical appointment, home visit, AMO, social aid |
| Taxes | Vehicle tax, housing tax, DGI taxes |
| Emergency | Numbers 19, 15 and 177, and the four procedures |
| Other | Route planner, assistant, FAQ, three languages, light and dark theme |

## 2. Redesigned or moved

| V1 | 2.0 |
|---|---|
| Sidebar with Transport, Housing, Jobs, Education, Healthcare, Payments, Taxes, Emergency | Topics inside Services; no direct link per topic |
| Transport and Assistant in the sidebar | Mostly footer and dashboard, so harder to find |
| Requests, sign-up, login and password (sample or browser only) | Real accounts and requests in the database |
| Balances and Pay buttons for taxes (sample) | Links to the official sites |
| Onboarding form | Phone and city only |

## 3. Missing

### Services

| V1 page | Not in the 2.0 catalogue |
|---|---|
| Civil registry | Civil Status Archive |
| Interior | Local Authority Registration, Public Gathering Permits, Civil Protection |
| Housing | Muhafadati (title-deed alerts) |
| Education | University Pre-registration, Massar and Tawjihi student portal, Baccalaureate certificate |
| Health | Tele-consultation |
| Payments | Utility Bills, Government Fees, Traffic Fines, Insurance (vehicle part), Subscriptions |

### Functions

| Area | Missing | State in V1 |
|---|---|---|
| Emergency | Map of nearby hospitals, pharmacies, police and gendarmerie | **Worked with live data**; replaced by Google Maps links, without gendarmerie |
| Emergency | Editable medical ID and emergency contacts | Worked, saved in the browser |
| Jobs | Offers with search, filters, sorting and pages | Search worked; the 4 offers were sample |
| Jobs | Recruitment exam block, careers by sector, preparation tools, alerts, CV, applications | Sample or demo |
| Health | Doctor search by specialty | Search worked; the 4 doctors were sample |
| Education | Academic calendar | Sample |
| Transport | Bus, tram, train and taxi buttons, destination shortcuts, current location, typed trips | Mixed |
| My Space | Appointments, activity chart | Sample |
| Profile | Address, country, editable email, onboarding details | Browser only |
| Account | Notification choices, two-step login | Demo |
| Help | Ticket form, live chat, quick topics, contact details | Ticket and chat were demo |

## 4. Intentionally removed

| Removed | Reason |
|---|---|
| Wallet balance, payment history, paid receipts | Invented amounts; no payment provider |
| SOS button | Contacted nobody, which is dangerous in an emergency |
| Fast Pass and "live" lines 4 and 12 | Demo with invented positions |
| Digital ID card | Imitated an official document with sample data |
| National ID at sign-up and login | Sensitive data the app does not need |
| Google sign-in button, password reset by email | Neither worked |
| Fixed amounts and delays (housing) | Cannot be guaranteed correct |

Justice, Foreign Affairs, Agriculture and Culture were "coming soon" links without content. They were removed from V1 before 2.0 (commit `823b251`).

## 5. In the code but not visible

- All 8 topics and 29 services, until the database is seeded.
- Request totals (open, completed, all) returned by the API but not displayed.
- A few unused texts and two unused icons.

## Added in 2.0 without a V1 origin

`job-search-support` (ANAPEC) and `vehicle-registration` (carte grise) do not appear in V1. They need a decision: keep or remove.

## Restoration plan (needs approval)

| Step | Work | Database change |
|---|---|---|
| 1 | Seed `m3ak_dev`; show a clear message when the catalogue is empty | Data only |
| 2 | Add the 14 missing services using V1's own names and descriptions, already written in three languages | Data only |
| 3 | Direct navigation to Health, Education, Jobs, Housing, Payments and Transport | None |
| 4 | Emergency map, gendarmerie, medical ID and contacts (kept on the device) | None |
| 5 | Transport shortcuts, help topics, profile address and country | Small migration |
| 6 | Jobs and doctor search, labelled as sample data | New tables |
| 7 | Appointments, support tickets, notification choices | New tables |

Each step ends with tests, and migrations run only on local databases. The items in section 4 stay out unless requested.

Decisions needed: keep or remove the two added services; accept labelled sample jobs and doctors, or wait for real sources.
