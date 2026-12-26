/**
 * RESTORE_DATABASE_URL=postgresql://… npm run db:restore -- backups/file.dump
 *
 * Restores into a separate, EMPTY database and never touches DATABASE_URL. Check the result,
 * then point DATABASE_URL to it. pg_restore refuses to continue if the tables already exist.
 */
import { runPgTool } from "./pg-tools.js";

try {
  const file = process.argv[2];
  const target = process.env.RESTORE_DATABASE_URL;
  if (!file || !target) throw new Error("Usage: RESTORE_DATABASE_URL=postgresql://… npm run db:restore -- <file.dump>");
  if (target === process.env.DATABASE_URL) throw new Error("RESTORE_DATABASE_URL must not be the live database.");
  runPgTool("pg_restore", target, ["--no-owner", "--no-privileges", "--single-transaction", "--exit-on-error", file]);
  console.log("Restore finished.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
