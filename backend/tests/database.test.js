import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import supertest from "supertest";
import { isConnectionError, isQueryTimeout } from "../src/utils/database-errors.js";
import { createErrorHandler } from "../src/middleware/error.middleware.js";
import { createApp, findService, prisma, resetDatabase, signedIn, requestBody } from "./helpers.js";

before(resetDatabase);
after(() => prisma.$disconnect());

const violates = (constraint, run) => assert.rejects(run, (error) => JSON.stringify(error, Object.getOwnPropertyNames(error)).includes(constraint) || error.message.includes(constraint));

describe("constraints hold without the application", () => {
  it("CHECK constraints refuse invalid rows", async () => {
    await violates("users_email_lowercase", () => prisma.$executeRaw`INSERT INTO users (email, password_hash, full_name, updated_at) VALUES ('UPPER@example.ma', 'x', 'Test', now())`);
    await violates("categories_name_localized", () => prisma.$executeRaw`INSERT INTO categories (slug, name, description, icon, updated_at) VALUES ('x', '{"en":"only"}', '{"en":"a","fr":"a","ar":"a"}', 'x', now())`);
    await violates("rate_counters_count_positive", () => prisma.$executeRaw`INSERT INTO rate_counters VALUES ('k', 0, now())`);
    await violates("blocked_ips_expiry_after_block", () => prisma.$executeRaw`INSERT INTO blocked_ips (ip_address, reason, request_count, blocked_at, expires_at, updated_at) VALUES ('192.0.2.9', 'x', 1, now(), now() - interval '1 day', now())`);
  });

  it("history cannot be edited, and used records cannot be deleted", async () => {
    const { post, user } = await signedIn(createApp());
    const body = await requestBody();
    const { id } = (await post("/requests", body).expect(201)).body.data;
    await violates("append-only", () => prisma.requestStatusHistory.updateMany({ where: { requestId: id }, data: { note: "rewritten" } }));
    await assert.rejects(() => prisma.user.delete({ where: { id: user.id } }), { code: "P2003" });
    await assert.rejects(() => prisma.service.delete({ where: { id: body.serviceId } }), { code: "P2003" });
  });

  it("a failed transaction leaves nothing behind", async () => {
    const { categoryId, ...service } = await findService("passport");
    const countBefore = await prisma.category.count();
    await assert.rejects(() =>
      prisma.$transaction([
        prisma.category.create({ data: { slug: "temporary", name: service.name, description: service.summary, icon: "x" } }),
        prisma.service.create({ data: { ...service, id: undefined, categoryId } }),
      ]),
    );
    assert.equal(await prisma.category.count(), countBefore);
  });
});

describe("failures", () => {
  it("cuts a query that runs too long", async () => {
    await assert.rejects(
      () => prisma.$transaction([prisma.$executeRaw`SET LOCAL statement_timeout = 50`, prisma.$queryRaw`SELECT 1 FROM pg_sleep(2)`]),
      isQueryTimeout,
    );
  });

  it("survives connections killed by the server", async () => {
    const app = createApp();
    await prisma.$executeRaw`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid()`;
    const res = await supertest(app).get("/api/v1/categories");
    assert.equal(res.status, 200);
  });

  it("answers 503 without internal details when the database is away", async () => {
    const error = Object.assign(new Error("connect ECONNREFUSED 10.0.0.5:5432 password=hunter2"), { code: "ECONNREFUSED" });
    assert.ok(isConnectionError(error));
    const sent = {};
    const res = { set: (k, v) => { sent[k] = v; }, status: (s) => { sent.status = s; return res; }, json: (b) => { sent.body = b; } };
    await createErrorHandler({})(error, { method: "GET", baseUrl: "/api", path: "/x" }, res, () => {});
    assert.equal(sent.status, 503);
    assert.equal(sent["Retry-After"], "5");
    assert.doesNotMatch(JSON.stringify(sent.body), /10\.0\.0\.5|hunter2|ECONN/);
  });
});
