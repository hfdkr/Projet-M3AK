/** npm run db:backup [-- folder] : writes a compressed dump of DATABASE_URL. */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { runPgTool } from "./pg-tools.js";

try {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const folder = path.resolve(process.argv[2] ?? "backups");
  mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `m3ak-${new Date().toISOString().replace(/[:.]/g, "-")}.dump`);
  // Counters are throwaway data; the table itself is kept.
  runPgTool("pg_dump", process.env.DATABASE_URL, ["-Fc", "--no-owner", "--no-privileges", "--exclude-table-data=rate_counters", "-f", file]);
  console.log(`Backup written: ${file}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
