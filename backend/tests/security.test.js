import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import supertest from "supertest";
import { RULES } from "../src/modules/security/rules.js";
import { clientIp } from "../src/modules/security/client-ip.js";
import { blockDurationMs, cleanUpSecurityData } from "../src/modules/security/blocks.service.js";
import { ORIGIN, PASSWORD, client, createApp, prisma, resetDatabase, signedIn, uniqueEmail } from "./helpers.js";

before(resetDatabase);
beforeEach(() => prisma.$executeRaw`TRUNCATE blocked_ips, security_events, rate_counters`);
after(() => prisma.$disconnect());

/** An app behind one trusted proxy: the last X-Forwarded-For value is the client address. */
function proxied() {
  const app = createApp();
  app.set("trust proxy", 1);
  const from = (ip) => ({
    get: (path) => supertest(app).get(`/api/v1${path}`).set("X-Forwarded-For", ip),
    post: (path, body) => supertest(app).post(`/api/v1${path}`).set("X-Forwarded-For", ip).set("Origin", ORIGIN).send(body),
  });
  return { app, from };
}
const register = (caller) => caller.post("/auth/register", { fullName: "Bot Test", email: uniqueEmail(), password: PASSWORD });
const times = async (n, run) => { for (let i = 0; i < n; i += 1) await run(i); };

describe("IP protection", () => {
  it("allows exactly the limit, then blocks the address for the whole API", async () => {
    const { from } = proxied();
    const bot = from("203.0.113.5");
    await times(RULES.register.limit, () => register(bot).expect(201));
    const refused = await register(bot).expect(429);
    assert.equal(refused.body.error.code, "RATE_LIMITED");
    assert.ok(Number(refused.headers["retry-after"]) > 0);
    await bot.get("/categories").expect(429);
    await from("203.0.113.6").get("/categories").expect(200);

    const row = await prisma.blockedIp.findUnique({ where: { ipAddress: "203.0.113.5" } });
    assert.equal(row.status, "ACTIVE");
    assert.equal(row.reason, "register");
    assert.equal(row.requestCount, RULES.register.limit + 1);
    assert.equal(await prisma.securityEvent.count({ where: { type: "IP_BLOCKED" } }), 1);
  });

  it("wrong passwords slow one login down but never block the address", async () => {
    const { from } = proxied();
    const { email } = await signedIn(createApp());
    const home = from("203.0.113.20");
    await times(RULES.loginAccount.limit, () => home.post("/auth/login", { email, password: "wrong password" }).expect(401));
    await home.post("/auth/login", { email, password: PASSWORD }).expect(429);
    await home.get("/categories").expect(200);
    // Someone else in the same home, and the owner elsewhere, still sign in.
    const other = await signedIn(createApp());
    await home.post("/auth/login", { email: other.email, password: PASSWORD }).expect(200);
    await from("203.0.113.21").post("/auth/login", { email, password: PASSWORD }).expect(200);
    assert.equal(await prisma.blockedIp.count(), 0);
  });

  it("a successful login clears the failures", async () => {
    const { from } = proxied();
    const { email } = await signedIn(createApp());
    const home = from("203.0.113.22");
    await times(3, async () => {
      await times(RULES.loginAccount.limit - 1, () => home.post("/auth/login", { email, password: "wrong password" }).expect(401));
      await home.post("/auth/login", { email, password: PASSWORD }).expect(200);
    });
  });

  it("blocks expire by themselves and get longer if the abuse returns", async () => {
    const bot = "203.0.113.30";
    const first = proxied();
    await times(RULES.register.limit + 1, () => register(first.from(bot)));
    await prisma.blockedIp.updateMany({ data: { blockedAt: new Date(Date.now() - 2000), expiresAt: new Date(Date.now() - 1000) } });
    const second = proxied();
    await second.from(bot).get("/categories").expect(200);
    await cleanUpSecurityData();
    assert.equal((await prisma.blockedIp.findFirst()).status, "EXPIRED");

    await times(RULES.register.limit + 1, () => register(second.from(bot)));
    const again = await prisma.blockedIp.findFirst();
    assert.equal(again.status, "ACTIVE");
    assert.equal(again.blockCount, 2);
    assert.equal(again.expiresAt - again.blockedAt, blockDurationMs(2));
    assert.equal(blockDurationMs(2), 2 * blockDurationMs(1));
    assert.ok(blockDurationMs(500) <= 24 * 3_600_000);
  });

  it("instances share counters and blocks", async () => {
    const [a, b] = [proxied(), proxied()];
    const bot = "203.0.113.40";
    await times(RULES.register.limit, (i) => register((i % 2 ? a : b).from(bot)).expect(201));
    await register(a.from(bot)).expect(429);
    // A fresh instance reads the list from PostgreSQL.
    await proxied().from(bot).get("/categories").expect(429);
  });

  it("a forged X-Forwarded-For does not change the address", async () => {
    const direct = createApp();
    const spoof = (i) =>
      supertest(direct).post("/api/v1/auth/register").set("Origin", ORIGIN).set("X-Forwarded-For", `198.51.100.${i}`)
        .send({ fullName: "Bot Test", email: uniqueEmail(), password: PASSWORD });
    await times(RULES.register.limit, (i) => spoof(i).expect(201));
    await spoof(99).expect(429);
    // Behind one proxy only the value the proxy itself added counts.
    const { from } = proxied();
    await prisma.$executeRaw`TRUNCATE blocked_ips, rate_counters`;
    await times(RULES.register.limit, (i) => register(from(`198.51.100.${i}, 203.0.113.50`)).expect(201));
    await register(from("198.51.100.200, 203.0.113.50")).expect(429);
  });

  it("repeated malformed requests lead to a block; form mistakes do not", async () => {
    const { app, from } = proxied();
    const person = from("203.0.113.60");
    await times(30, () => person.post("/auth/register", { email: "bad" }).then((r) => assert.notEqual(r.status, 201)));
    const broken = () => supertest(app).post("/api/v1/auth/login").set("X-Forwarded-For", "203.0.113.61").set("Origin", ORIGIN).set("Content-Type", "application/json").send("{oops");
    await times(RULES.suspicious.limit + 1, () => broken().expect(400));
    await broken().expect(429);
    assert.equal((await prisma.blockedIp.findUnique({ where: { ipAddress: "203.0.113.61" } })).reason, "suspicious");
  });

  it("an administrator can review and release an address", async () => {
    const { app, from } = proxied();
    const admin = await signedIn(app, "ADMIN");
    const bot = from("203.0.113.70");
    await times(RULES.register.limit + 1, () => register(bot));
    const list = await admin.get("/admin/blocked-ips?status=ACTIVE").expect(200);
    assert.equal(list.body.data[0].reason, "register");
    await admin.post(`/admin/blocked-ips/${list.body.data[0].id}/release`).expect(200);
    await register(bot).expect(201);
    const events = await admin.get("/admin/security-events?ip=203.0.113.70").expect(200);
    assert.equal(events.body.data[0].type, "IP_BLOCKED");
  });

  it("groups IPv6 by /64 and unwraps IPv4-mapped addresses", () => {
    assert.equal(clientIp({ ip: "::ffff:192.0.2.1" }), "192.0.2.1");
    assert.equal(clientIp({ ip: "2001:db8:1:2:aaaa::1" }), "2001:db8:1:2::/64");
    assert.equal(clientIp({ ip: "2001:db8:1:2:3:4:5:6" }), "2001:db8:1:2::/64");
    assert.equal(clientIp({ ip: "::1" }), "0:0:0:0::/64");
  });
});

describe("request integrity", () => {
  it("refuses writes from another site or without an origin", async () => {
    const app = createApp();
    const { agent, get } = await signedIn(app);
    await agent.post("/api/v1/auth/logout").set("Origin", "https://evil.example").expect(403);
    await agent.post("/api/v1/auth/logout").expect(403);
    await agent.post("/api/v1/auth/login").set("Origin", ORIGIN).type("form").send("email=a").expect(403);
    await get("/users/me").expect(200);
  });

  it("treats SQL in every input as plain text", async () => {
    const app = createApp();
    const admin = await signedIn(app, "ADMIN");
    const usersBefore = await prisma.user.count();
    const attacks = ["' OR '1'='1", "'; DROP TABLE users; --", "%' UNION SELECT password_hash FROM users --", "\\'; SELECT pg_sleep(5) --"];
    for (const attack of attacks) {
      const q = encodeURIComponent(attack);
      const search = await client(app).get(`/services?q=${q}`).expect(200);
      assert.doesNotMatch(JSON.stringify(search.body), /argon2/);
      assert.equal((await admin.get(`/admin/requests?q=${q}`).expect(200)).body.meta.total, 0);
      await client(app).get(`/services?category=${q}`).expect(400);
      await client(app).get(`/services/${q}`).expect(400);
      await client(app).get(`/services?page=${q}`).expect(400);
      await client(app).post("/auth/login", { email: attack, password: attack }).expect(400);
      await admin.get(`/requests/${q}`).expect(400);
    }
    assert.equal(await prisma.user.count(), usersBefore);
  });

  it("refuses oversized bodies, unknown endpoints and query tricks", async () => {
    const api = client(createApp());
    await api.post("/auth/login", { email: "a@b.ma", password: "x".repeat(60_000) }).expect(413);
    await api.get("/nothing-here").expect(404);
    await api.get("/services?q[$ne]=1&q[]=2").expect(200);
    await api.get("/services?page=1&page=2").expect(400);
  });

  it("sends security headers and keeps private answers out of caches", async () => {
    const res = await client(createApp()).get("/auth/me").expect(200);
    assert.match(res.headers["content-security-policy"], /default-src 'self'/);
    assert.doesNotMatch(res.headers["content-security-policy"], /unsafe/);
    assert.equal(res.headers["cache-control"], "no-store");
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.equal(res.headers["x-powered-by"], undefined);
    assert.equal(res.headers["access-control-allow-origin"], undefined);
  });

  it("keeps emails, passwords and query strings out of security events", async () => {
    const api = client(createApp());
    await api.post("/auth/login", { email: "secret.person@example.ma", password: "my secret password" }).expect(401);
    await api.get("/nothing?token=abc123").expect(404);
    const events = JSON.stringify(await prisma.securityEvent.findMany());
    assert.match(events, /LOGIN_FAILED/);
    assert.doesNotMatch(events, /secret|abc123/);
  });
});

describe("assistant", () => {
  it("answers without a key, validates input and stores nothing", async () => {
    const api = client(createApp());
    const res = await api.post("/assistant", { question: "Comment suivre ma demande ?", lang: "fr" }).expect(200);
    assert.equal(res.body.data.mode, "offline");
    assert.match(res.body.data.answer, /Mes demandes/);
    await api.post("/assistant", { question: "" }).expect(400);
    await api.post("/assistant", { question: "x".repeat(501) }).expect(400);
    await api.post("/assistant", { question: "hi", history: [{ role: "system", content: "x" }] }).expect(400);
  });
});
