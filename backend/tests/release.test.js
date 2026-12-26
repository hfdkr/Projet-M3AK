import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { releaseTargetProblem } from "../scripts/release-target.js";

const BACKEND = fileURLToPath(new URL("..", import.meta.url));
const url = (database, options = "") => `postgresql://someone:s3cret-value@db.internal:5432/${database}${options}`;

/** Loads the settings as the server would, with only these variables. */
function loadEnv(variables) {
  const { PATH, SystemRoot } = process.env;
  const code = 'import("./src/config/env.js").then(({ default: env }) => console.log(env.APP_ORIGIN)).catch((error) => { console.error(error.message); process.exit(1); })';
  const { status, stdout, stderr } = spawnSync(process.execPath, ["-e", code], { cwd: BACKEND, env: { PATH, SystemRoot, ...variables }, encoding: "utf8" });
  return { status, origin: stdout.trim(), stderr };
}

describe("release: which database may be migrated", () => {
  it("accepts the production database, with the suffix the host may add", () => {
    assert.equal(releaseTargetProblem(url("m3ak_production")), null);
    assert.equal(releaseTargetProblem(url("m3ak_production_x7k2")), null);
  });

  for (const name of ["m3ak_dev", "boutique_db", "m3ak_test", "postgres", "m3ak_productions", "old_m3ak_production", ""]) {
    it(`refuses "${name}"`, () => assert.match(releaseTargetProblem(url(name)), /m3ak_production/));
  }

  it("refuses a missing or broken address, and options that change the target", () => {
    assert.ok(releaseTargetProblem(undefined));
    assert.ok(releaseTargetProblem("not an address"));
    for (const option of ["?host=other", "?dbname=m3ak_dev", "?sslmode=require&port=1"]) assert.ok(releaseTargetProblem(url("m3ak_production", option)), option);
    assert.equal(releaseTargetProblem(url("m3ak_production", "?sslmode=require")), null);
  });

  it("stops the command before Prisma runs, without printing the password", () => {
    const { status, stdout, stderr } = spawnSync(process.execPath, ["scripts/release-target.js"], { cwd: BACKEND, env: { ...process.env, DATABASE_URL: url("m3ak_dev") }, encoding: "utf8" });
    assert.equal(status, 1);
    assert.doesNotMatch(stdout + stderr, /s3cret-value/);
  });
});

describe("release: public address", () => {
  const production = { NODE_ENV: "production", DATABASE_URL: url("m3ak_production") };

  it("uses the address given by Render, unless APP_ORIGIN is set", () => {
    const RENDER_EXTERNAL_URL = "https://m3ak.onrender.com";
    assert.equal(loadEnv({ ...production, RENDER_EXTERNAL_URL }).origin, RENDER_EXTERNAL_URL);
    assert.equal(loadEnv({ ...production, RENDER_EXTERNAL_URL, APP_ORIGIN: "" }).origin, RENDER_EXTERNAL_URL);
    assert.equal(loadEnv({ ...production, RENDER_EXTERNAL_URL, APP_ORIGIN: "https://m3ak.example/" }).origin, "https://m3ak.example");
  });

  it("does not start in production without a secure address", () => {
    const { status, stderr } = loadEnv(production);
    assert.equal(status, 1);
    assert.match(stderr, /APP_ORIGIN/);
    assert.doesNotMatch(stderr, /s3cret-value/);
  });
});
