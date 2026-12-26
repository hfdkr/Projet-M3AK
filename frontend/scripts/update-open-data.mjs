/**
 * Downloads the figures about Morocco shown on the site into src/data/morocco.json.
 *   npm run data:update -w frontend
 * Source: World Bank Open Data, World Development Indicators, licence CC BY 4.0. The site itself never
 * calls the World Bank: visitors get this file, reviewed and committed like any other change.
 */
import { writeFile } from "node:fs/promises";

const INDICATORS = {
  internet: "IT.NET.USER.ZS",
  urban: "SP.URB.TOTL.IN.ZS",
  mobile: "IT.CEL.SETS.P2",
  population: "SP.POP.TOTL",
  lifeExpectancy: "SP.DYN.LE00.IN",
};
const TIMEOUT_MS = 30_000;

async function latest(code) {
  const response = await fetch(`https://api.worldbank.org/v2/country/MAR/indicator/${code}?format=json&mrnev=1`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${code}: HTTP ${response.status}`);
  const [meta, rows] = await response.json();
  const row = rows?.[0];
  if (typeof row?.value !== "number" || !/^\d{4}$/.test(row.date)) throw new Error(`${code}: no usable value`);
  return { value: row.value, year: Number(row.date), indicator: code, title: row.indicator.value, sourceUpdated: meta.lastupdated };
}

const entries = await Promise.all(Object.entries(INDICATORS).map(async ([name, code]) => [name, await latest(code)]));
const file = {
  source: "World Bank, World Development Indicators",
  sourceUrl: "https://data.worldbank.org/country/morocco",
  licence: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
  retrievedOn: new Date().toISOString().slice(0, 10),
  indicators: Object.fromEntries(entries),
};
await writeFile(new URL("../src/data/morocco.json", import.meta.url), `${JSON.stringify(file, null, 2)}\n`);
console.log(Object.entries(file.indicators).map(([name, { value, year }]) => `${name}: ${value} (${year})`).join("\n"));
