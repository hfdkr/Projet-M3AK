import { spawnSync } from "node:child_process";

/** The password travels in the environment, not in the arguments, which other users can list. */
export function runPgTool(tool, databaseUrl, args) {
  const url = new URL(databaseUrl);
  const command = process.env.PG_BIN ? `${process.env.PG_BIN}/${tool}` : tool;
  const connection = ["-h", url.hostname, "-p", url.port || "5432", "-U", decodeURIComponent(url.username), "-d", url.pathname.slice(1)];
  const env = { ...process.env, ...(url.password && { PGPASSWORD: decodeURIComponent(url.password) }) };
  const { status, error } = spawnSync(command, [...connection, ...args], { env, stdio: ["ignore", "inherit", "inherit"] });
  if (error) throw new Error(`${tool} could not start (${error.code}). Add PostgreSQL's bin folder to PATH or set PG_BIN.`);
  if (status !== 0) throw new Error(`${tool} failed with exit code ${status}`);
}
