# Implementation report

26 December 2026, branch `m3ak-2.0`. Everything is local: nothing was committed, pushed, merged or deployed, and version 1 files are unchanged.

## 1. What changed

M3AK 2.0 went from 29 services in 8 topics to **73 services in 16 topics**, with 14 guides and offers, a map, a new design in three languages, and new tools for citizens and administrators. The full list is in [FEATURE_INVENTORY](FEATURE_INVENTORY.md).

The database has five new tables and new columns on services. The migration only adds.

## 2. New pages

- **Public:** guides, one guide, nearby places, contact, how it works, about, data and sources, privacy, terms.
- **Citizen:** saved services, notifications.
- **Administrator:** overview, guides and offers, messages.

Redesigned: landing, catalogue, service, emergency, transport, assistant, dashboard and the layout of every other page.

## 3. Restored from version 1

Fourteen services and four functions (map, medical card, trip from my position, contact form), listed in the [inventory](FEATURE_INVENTORY.md#restored-from-version-1). Some version 1 features were left out on purpose because they showed invented data; [each has its reason](FEATURE_INVENTORY.md#not-restored-on-purpose).

## 4. New services and data

Every service carries a label. **21 are checked** on an official page, 41 are general explanations without fees or conditions, and 11 wait because the official page could not be opened. Names, labels and links: [SERVICE_CATALOGUE_SOURCES](SERVICE_CATALOGUE_SOURCES.md).

Open data: World Bank figures (CC BY 4.0) and OpenStreetMap places (ODbL), both credited on the site.

## 5. Animation and visual work

- A 3D zellige panel on the first screen, whose 16 pieces are the 16 topics. It assembles, comes apart on scroll, and each piece is a link. A drawing takes its place without WebGL, with reduced motion or to save data.
- The request story follows the scroll and uses the real tracking component.
- Six glazes, two typefaces with Arabic, one shape and colour for each topic, light and dark.
- No video: no footage with clear rights was found.

Reasons: [CREATIVE_RESEARCH](CREATIVE_RESEARCH.md), [M3AK_CREATIVE_DIRECTION](M3AK_CREATIVE_DIRECTION.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md).

## 6. On a phone

- No sideways scrolling at ten sizes from 320 to 2560 px, one of them landscape.
- Bottom bar with five places, controls of at least 44 px, topics as a native list.
- Installable. The service list, visited services and guides, information pages and emergency numbers can be read offline.

Checked in Edge at phone sizes, **not on a physical phone**, and not in Safari or Firefox.

## 7. Test results

| Check | Result |
|---|---|
| Backend tests | 67 of 67 |
| Interface tests | 20 of 20 |
| Browser tests | 38 of 38 |
| Types, code rules, production build | No error |
| WCAG 2.2 AA, automatic part (axe), on every public, citizen and administration page | No violation |

The backend and browser tests ran on private temporary databases, never on `m3ak_dev`.

The last round found three problems, all fixed: a filter box that ticked late on a slow computer; a width check that measured before the browser had finished resizing; and browser tests that blocked themselves when run twice, because the address protection worked. The width check was proved with a deliberate overflow.

Lighthouse, one local run per page, compressed files, simulated phone unless noted:

| Page | Performance | Largest content |
|---|---|---|
| Landing, phone | 87–88 | 3.0 s |
| Services, phone | 83 | 1.0 s |
| One service, phone | 92 | |
| Landing, desktop | 98 | 1.1 s |

Accessibility, best practices and SEO were 100 on each page measured. One run of the Arabic landing page gave 65; a separate trace showed the same work as in English, so it was probably noise, but it should be measured again once online.

## 8. Limits

- **Content:** 52 of 73 services are not fully checked. Arabic and French need a native reader.
- **Accounts:** no password reset by email, email verification or second factor. No deletion of an account from the site.
- **Not official:** requests reach only M3ak's own administrators, never an administration.
- **Map:** depends on a free public service that can be slow or refuse.
- **Dependencies:** `npm audit` shows 4 high alerts from the Prisma command. A tested fix waits for approval: [DEPENDENCIES](DEPENDENCIES.md).
- **Version 1 online:** the `.backup` folder stays public until `fix/remove-public-backup` is merged.
- **Accessibility:** no test with a real screen reader or with disabled people.
- **Not done:** load test, independent security review, legal review.

## 9. Run and preview

From the project folder. PostgreSQL must be running and `backend/.env` filled in.

```powershell
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run build
npm run dev
```

Then open <http://localhost:3000>. `db:migrate` changes the database named in `backend/.env`; check that it is your development one. Neither command deletes data, and seeding keeps what an administrator edited.

For the tests, create the database once, with the PostgreSQL administrator password:

```powershell
& "C:\Program Files\PostgreSQL\19\bin\psql.exe" -h localhost -U postgres -c "CREATE DATABASE m3ak_test OWNER m3ak_app;"
```

## Creative review

| Question | Answer |
|---|---|
| What makes it memorable? | The panel of 16 stars on a honey ground, which comes apart and closes again |
| What is Moroccan about it? | The way zellige is built: cut pieces, laid in order. No arch, lantern, flag or State emblem |
| Which decisions come from research? | Search first (GOV.UK), life moments (borger.dk), a large colour field (ch.ch, Helsinki), a bottom bar (Guichet.lu), one 3D object (basement.studio) |
| What is original? | One star per topic, kept everywhere: hero, lists, search, and the path of a request |
| What does motion explain? | Scattered procedures brought together; the stages of a request |
| Does it stay usable without effects? | Yes. The browser tests run with reduced motion, and the panel has a drawn version |
| Where is it still weak? | Lists are long: the full catalogue is about 18,000 px high on a small phone. No photograph shows people or places |
| What next? | Watch five people look for a real procedure, then shorten what they skip |
