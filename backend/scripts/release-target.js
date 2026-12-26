/**
 * Runs before the migration of a release (`npm run db:release`). It stops unless DATABASE_URL names the
 * production database of M3AK, so a wrong setting can never migrate a development or another project's
 * database. The host may add a suffix to the name.
 */
const PRODUCTION_NAME = /^\/m3ak_production(_[a-z0-9]+)?$/;
const SAFE_OPTIONS = new Set(["sslmode"]);

/** Returns the reason to refuse, or null. Never repeats the address: it holds a password. */
export function releaseTargetProblem(databaseUrl) {
  if (!databaseUrl || !URL.canParse(databaseUrl)) return "DATABASE_URL is missing or is not an address.";
  const { pathname, searchParams } = new URL(databaseUrl);
  if (!PRODUCTION_NAME.test(pathname)) return "DATABASE_URL must name the database m3ak_production.";
  const unsafe = [...searchParams.keys()].find((name) => !SAFE_OPTIONS.has(name));
  return unsafe ? "DATABASE_URL has an option that could change the target. Only sslmode is allowed." : null;
}

if (import.meta.main) {
  const problem = releaseTargetProblem(process.env.DATABASE_URL);
  if (problem) {
    console.error(`Release stopped, nothing was changed. ${problem}`);
    process.exitCode = 1;
  } else {
    console.log("Release target accepted.");
  }
}
