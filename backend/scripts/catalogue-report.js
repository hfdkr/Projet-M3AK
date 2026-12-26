/** Writes docs/SERVICE_CATALOGUE_SOURCES.md from the catalogue itself, so the two cannot disagree. */
import { writeFileSync } from "node:fs";
import { ARTICLES } from "../prisma/articles.js";
import { CATALOGUE } from "../prisma/catalogue/index.js";

const LABELS = { VERIFIED: "Checked", GENERAL: "General", PENDING: "Awaiting" };
/** Like the database: a service without a label is awaiting verification. */
const trustOf = ({ trust = "PENDING" }) => trust;
const services = CATALOGUE.flatMap(({ services: items }) => items);
const count = (trust) => services.filter((service) => trustOf(service) === trust).length;
const links = ({ sources, officialUrl }) => {
  const all = sources?.length ? sources : officialUrl ? [{ title: new URL(officialUrl).hostname, url: officialUrl }] : [];
  return all.map(({ title, url }) => `[${title}](${url})`).join(", ") || "none";
};
const day = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");
const row = (item, name) => `| ${name} | \`${item.slug}\` | ${LABELS[trustOf(item)]} | ${day(item.verifiedAt)} | ${links(item)} |`;
const HEAD = "| Name | Address | Label | Checked on | Official pages |\n|---|---|---|---|---|";

const text = `# Service catalogue and its sources

Written by \`npm run catalogue:report -w backend\` from \`backend/prisma/catalogue/\` and \`backend/prisma/articles.js\`. Do not edit by hand: change the catalogue and run the command again.

**${services.length} services in ${CATALOGUE.length} topics:** ${count("VERIFIED")} checked, ${count("GENERAL")} general, ${count("PENDING")} awaiting verification. **${ARTICLES.length} articles.**

## What the labels mean

| Label | Meaning | What the page may say |
|---|---|---|
| Checked | The facts were read on the official page, on the date shown | Fees, conditions and contacts, each with its source |
| General | The text explains the procedure in general terms | No fee, no condition, no contact |
| Awaiting | The official page could not be opened during the check | The same, plus a warning to ask the administration |

A test refuses a fee, a condition or a contact on a service that is not checked, and the API refuses the label "Checked" without a source and a date. All labels describe a reading by this student project, not an approval by an administration. The three languages were written for M3ak; they are not official translations.

## How to check a service again

1. Open its official page. Use only pages of the administration in charge.
2. Compare the audience, the documents, the fee and the contact.
3. In Administration, Services, correct the text in the three languages, set the label, the date and the source.
4. If the page is down or refuses access, use "Awaiting verification". Do not copy a blog or a news site.

Seeding again never overwrites what an administrator changed.

## Open data

| Data | Source | Licence | Taken on | How it gets here |
|---|---|---|---|---|
| Internet users, urban population, mobile subscriptions, population, life expectancy | [World Bank, World Development Indicators](https://data.worldbank.org/country/morocco) | CC BY 4.0 | 2026-12-26 | \`npm run data:update -w frontend\` calls the public API and rewrites \`frontend/src/data/morocco.json\`. Run by hand, reviewed, then committed |
| Pharmacies, hospitals, police, town halls and other places | [OpenStreetMap](https://www.openstreetmap.org/copyright) through the Overpass API | ODbL | Asked live | The browser asks directly; M3ak stores nothing. If the service is down, the page offers a link to Google Maps |

Not used: pages that refuse automated reading, sources without a clear licence, and the literacy figure of the World Bank (2014, too old to show as current).

${CATALOGUE.map((category) => `## ${category.name.en}\n\n${HEAD}\n${category.services.map((service) => row(service, service.name.en)).join("\n")}`).join("\n\n")}

## Articles

${HEAD}
${ARTICLES.map((article) => row(article, article.title.en)).join("\n")}
`;
writeFileSync(new URL("../../docs/SERVICE_CATALOGUE_SOURCES.md", import.meta.url), text);
console.log(`docs/SERVICE_CATALOGUE_SOURCES.md: ${services.length} services, ${ARTICLES.length} articles`);
