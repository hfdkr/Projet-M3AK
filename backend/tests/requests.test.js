import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { CATALOGUE, client, createApp, findService, prisma, requestBody, resetDatabase, signedIn } from "./helpers.js";

const app = createApp();
let citizen, stranger, admin;
before(async () => {
  await resetDatabase();
  [citizen, stranger, admin] = await Promise.all([signedIn(app), signedIn(app), signedIn(app, "ADMIN")]);
});
after(() => prisma.$disconnect());

const submit = async () => (await citizen.post("/requests", await requestBody()).expect(201)).body.data;
const move = (id, status, note) => admin.patch(`/admin/requests/${id}/status`, { status, note });

describe("catalogue", () => {
  it("is public, cacheable, and finds services in the three languages", async () => {
    const visitor = client(app);
    const categories = await visitor.get("/categories").expect(200);
    assert.equal(categories.body.data.length, CATALOGUE.length);
    assert.match(categories.headers["cache-control"], /public/);
    for (const q of ["birth", "NAISSANCE", "الولادة", "certificat residence"]) {
      const res = await visitor.get(`/services?q=${encodeURIComponent(q)}`).expect(200);
      assert.ok(res.body.data.length > 0, q);
    }
    const filtered = await visitor.get("/services?category=housing").expect(200);
    assert.ok(filtered.body.data.every((s) => s.category.slug === "housing"));
  });

  it("paginates", async () => {
    const res = await client(app).get("/services?page=2&pageSize=5").expect(200);
    assert.equal(res.body.data.length, 5);
    assert.equal(res.body.meta.page, 2);
    await client(app).get("/services?pageSize=5000").expect(400);
  });

  it("hides inactive services and answers 404 without caching it", async () => {
    const { id } = await findService("passport");
    assert.equal((await client(app).get("/services/passport").expect(200)).body.data.id, id);
    await admin.patch(`/admin/services/${id}`, { isActive: false }).expect(200);
    const res = await client(app).get("/services/passport").expect(404);
    assert.equal(res.headers["cache-control"], "no-store");
    await citizen.post("/requests", await requestBody("passport")).expect(404);
    await admin.patch(`/admin/services/${id}`, { isActive: true }).expect(200);
  });
});

describe("citizen requests", () => {
  it("creates a request with its first history entry", async () => {
    const created = await submit();
    assert.match(created.reference, /^M3-[2-9A-HJ-NP-Z]{8}$/);
    assert.equal(created.status, "SUBMITTED");
    assert.equal(created.history.length, 1);
    assert.equal(created.contactPhone, "+212612345678");
  });

  it("returns the first request when the same form is sent twice, even at once", async () => {
    const body = await requestBody();
    const results = await Promise.all([citizen.post("/requests", body), citizen.post("/requests", body)]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 201]);
    assert.equal(results[0].body.data.id, results[1].body.data.id);
  });

  it("refuses bad input and services without online requests", async () => {
    const body = await requestBody();
    for (const patch of [{ details: "short" }, { contactPhone: "12" }, { city: "" }, { serviceId: "1" }, { details: `null\u0000byte is refused` }]) {
      await citizen.post("/requests", { ...body, ...patch }).expect(400);
    }
    const res = await citizen.post("/requests", await requestBody("income-tax")).expect(409);
    assert.equal(res.body.error.code, "NOT_REQUESTABLE");
  });

  it("cancels only while the request is open", async () => {
    const { id } = await submit();
    const cancelled = await citizen.post(`/requests/${id}/cancel`).expect(200);
    assert.equal(cancelled.body.data.status, "CANCELLED");
    assert.equal(cancelled.body.data.canCancel, false);
    await citizen.post(`/requests/${id}/cancel`).expect(409);
  });

  it("feeds the dashboard", async () => {
    const res = await citizen.get("/dashboard").expect(200);
    assert.ok(res.body.data.counts.open >= 1);
    assert.ok(res.body.data.recentRequests.length <= 5);
    const empty = await stranger.get("/dashboard").expect(200);
    assert.deepEqual(empty.body.data, { recentRequests: [], counts: { total: 0, open: 0, actionRequired: 0, completed: 0 } });
  });
});

describe("access control", () => {
  it("another citizen cannot read or cancel a request (IDOR)", async () => {
    const { id } = await submit();
    await stranger.get(`/requests/${id}`).expect(404);
    await stranger.post(`/requests/${id}/cancel`).expect(404);
    const mine = await stranger.get("/requests/my").expect(200);
    assert.equal(mine.body.meta.total, 0);
  });

  it("a user id in the body is ignored", async () => {
    const res = await citizen.post("/requests", { ...(await requestBody()), userId: stranger.user.id }).expect(201);
    const row = await prisma.serviceRequest.findUnique({ where: { id: res.body.data.id } });
    assert.equal(row.userId, citizen.user.id);
  });

  it("visitors get 401 and citizens 403 on every admin route", async () => {
    const id = crypto.randomUUID();
    const calls = [
      ["get", "/admin/users"], ["get", "/admin/requests"], ["get", `/admin/requests/${id}`], ["get", "/admin/categories"],
      ["get", "/admin/services"], ["get", "/admin/blocked-ips"], ["get", "/admin/security-events"],
      ["patch", `/admin/requests/${id}/status`], ["post", "/admin/categories"], ["patch", `/admin/categories/${id}`],
      ["post", "/admin/services"], ["patch", `/admin/services/${id}`], ["post", `/admin/blocked-ips/${id}/release`],
    ];
    for (const [method, path] of calls) {
      await client(app)[method](path, {}).expect(401);
      await citizen[method](path, {}).expect(403);
      // This many refusals would block the address, which security.test.js covers.
      await prisma.rateCounter.deleteMany();
    }
    await client(app).get("/requests/my").expect(401);
    await client(app).get("/dashboard").expect(401);
  });
});

describe("administration", () => {
  it("moves a request through its life and records each step", async () => {
    const { id } = await submit();
    await move(id, "COMPLETED").expect(409);
    await move(id, "ACTION_REQUIRED").expect(400);
    await move(id, "ACTION_REQUIRED", "Please give the year of the record.").expect(200);
    await move(id, "IN_REVIEW").expect(200);
    await move(id, "APPROVED").expect(200);
    const done = await move(id, "COMPLETED").expect(200);
    assert.deepEqual(done.body.data.allowedStatuses, []);
    const seen = (await citizen.get(`/requests/${id}`).expect(200)).body.data;
    assert.deepEqual(seen.history.map((h) => h.toStatus), ["SUBMITTED", "ACTION_REQUIRED", "IN_REVIEW", "APPROVED", "COMPLETED"]);
    assert.equal(seen.history[1].note, "Please give the year of the record.");
    assert.equal("changedBy" in seen.history[1], false);
  });

  it("two simultaneous decisions cannot both succeed", async () => {
    const { id } = await submit();
    const results = await Promise.all([move(id, "IN_REVIEW"), move(id, "REJECTED", "Duplicate file.")]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    assert.equal(await prisma.requestStatusHistory.count({ where: { requestId: id } }), 2);
  });

  it("searches requests and lists users without password hashes", async () => {
    const { reference } = await submit();
    const found = await admin.get(`/admin/requests?q=${reference.toLowerCase()}`).expect(200);
    assert.equal(found.body.meta.total, 1);
    const users = await admin.get("/admin/users").expect(200);
    assert.doesNotMatch(JSON.stringify(users.body), /argon2|passwordHash/);
  });

  it("manages categories and services, and refuses unsafe links", async () => {
    const text = (value) => ({ en: value, fr: value, ar: value });
    const list = { en: [], fr: [], ar: [] };
    const category = await admin.post("/admin/categories", { slug: "culture", name: text("Culture"), description: text("Culture"), icon: "culture" }).expect(201);
    const service = { slug: "library-card", categoryId: category.body.data.id, name: text("Library card"), summary: text("Borrow books"), requirements: list, steps: list };
    await admin.post("/admin/services", { ...service, officialUrl: "javascript:alert(1)" }).expect(400);
    const created = await admin.post("/admin/services", service).expect(201);
    await admin.post("/admin/services", service).expect(409);
    await admin.patch(`/admin/services/${created.body.data.id}`, { name: text("Reader card") }).expect(200);
    assert.equal((await client(app).get("/services?q=reader").expect(200)).body.meta.total, 1);
    await admin.post("/admin/services", { ...service, slug: "other", categoryId: crypto.randomUUID() }).expect(409);
  });
});
