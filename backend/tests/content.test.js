import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { ARTICLES } from "../prisma/articles.js";
import { seedCatalogue } from "../prisma/seed.js";
import { CATALOGUE, client, createApp, findService, prisma, requestBody, resetDatabase, signedIn } from "./helpers.js";

const app = createApp();
const visitor = client(app);
const localized = (value) => ({ en: value, fr: value, ar: value });
const emptyList = { en: [], fr: [], ar: [] };
let citizen, stranger, admin;
before(async () => {
  await resetDatabase();
  [citizen, stranger, admin] = await Promise.all([signedIn(app), signedIn(app), signedIn(app, "ADMIN")]);
});
after(() => prisma.$disconnect());

describe("catalogue content", () => {
  const all = CATALOGUE.flatMap((category) => category.services);

  it("has every text in the three languages", () => {
    for (const item of [...all, ...CATALOGUE, ...ARTICLES]) {
      for (const field of ["name", "title", "summary", "description", "audience", "fees"]) {
        if (item[field]) assert.ok(["en", "fr", "ar"].every((lang) => item[field][lang]?.trim()), `${item.slug}.${field}`);
      }
      for (const field of ["requirements", "steps", "eligibility", "body"]) {
        if (item[field]) assert.equal(new Set(Object.values(item[field]).map((list) => list.length)).size, 1, `${item.slug}.${field}`);
      }
    }
  });

  it("states fees and conditions only with a source and a date", () => {
    for (const { slug, fees, eligibility, contact, trust, sources, verifiedAt } of all) {
      if (trust === "VERIFIED") assert.ok(sources.length > 0 && verifiedAt, slug);
      else assert.ok(!fees && !eligibility && !contact, slug);
    }
  });

  it("can be loaded again without changing what an administrator edited", async () => {
    const { id } = await findService("passport");
    await prisma.service.update({ where: { id }, data: { sortOrder: 77 } });
    await seedCatalogue();
    assert.equal((await findService("passport")).sortOrder, 77);
    assert.equal(await prisma.service.count(), all.length);
    assert.equal(await prisma.article.count(), ARTICLES.length);
  });

  it("serves the proof, related services and guides with a service", async () => {
    const { data } = (await visitor.get("/services/criminal-record").expect(200)).body;
    assert.equal(data.trust, "VERIFIED");
    assert.ok(data.sources[0].url.startsWith("https://"));
    assert.ok(data.related.length > 0 && data.related.every((s) => s.slug !== data.slug && s.category.slug === data.category.slug));
    assert.ok(data.guides.some((guide) => guide.slug === "criminal-record-by-email"));
    assert.equal(data.searchText, undefined);
  });

  it("finds a service in spite of articles and small words", async () => {
    for (const q of ["البطاقة الوطنية", "carte d'identité", "my passport"]) {
      const { data } = (await visitor.get(`/services?q=${encodeURIComponent(q)}`).expect(200)).body;
      if (q !== "my passport") assert.ok(data.some((s) => s.slug === "national-id-card"), q);
      else assert.ok(data.some((s) => s.slug === "passport"), q);
    }
  });
});

describe("popular services", () => {
  it("filters by online request and by verified content", async () => {
    const list = async (query) => (await visitor.get(`/services?pageSize=100&${query}`)).body.data;
    const [online, verified] = [await list("online=1"), await list("verified=1")];
    assert.ok(online.length > 0 && online.every(({ isRequestable }) => isRequestable));
    assert.ok(verified.length > 0 && verified.every(({ trust }) => trust === "VERIFIED"));
    assert.equal(verified.length, CATALOGUE.flatMap(({ services }) => services).filter(({ trust }) => trust === "VERIFIED").length);
  });

  it("counts views by day, without anything about the visitor", async () => {
    await Promise.all([1, 2, 3].map(() => visitor.post("/services/passport/views").expect(204)));
    await visitor.post("/services/youth-pass/views").expect(204);
    await visitor.post("/services/does-not-exist/views").expect(404);
    const { data } = (await visitor.get("/services/popular").expect(200)).body;
    assert.deepEqual(data.map((s) => [s.slug, s.views]), [["passport", 3], ["youth-pass", 1]]);
    assert.deepEqual(Object.keys((await prisma.serviceView.findFirst())).sort(), ["count", "day", "serviceId"]);
  });
});

describe("saved services", () => {
  it("belong to one citizen", async () => {
    const { id } = await findService("passport");
    await visitor.get("/saved").expect(401);
    await citizen.put(`/saved/${id}`).expect(200);
    await citizen.put(`/saved/${id}`).expect(200);
    assert.deepEqual((await citizen.get("/saved")).body.data.map((s) => s.slug), ["passport"]);
    assert.equal((await stranger.get("/saved")).body.data.length, 0);
    await stranger.del(`/saved/${id}`).expect(200);
    assert.equal((await citizen.get("/saved")).body.data.length, 1);
    await citizen.del(`/saved/${id}`).expect(200);
    assert.equal((await citizen.get("/saved")).body.data.length, 0);
    await citizen.put(`/saved/${crypto.randomUUID()}`).expect(404);
  });
});

describe("notifications", () => {
  it("tell the citizen, and only them, that a request moved", async () => {
    const { id } = (await citizen.post("/requests", await requestBody()).expect(201)).body.data;
    await admin.patch(`/admin/requests/${id}/status`, { status: "IN_REVIEW" }).expect(200);
    await admin.patch(`/admin/requests/${id}/status`, { status: "ACTION_REQUIRED", note: "Add your address." }).expect(200);
    const { data, meta } = (await citizen.get("/notifications").expect(200)).body;
    assert.deepEqual(data.map((n) => n.status), ["ACTION_REQUIRED", "IN_REVIEW"]);
    assert.equal(meta.unread, 2);
    assert.equal((await stranger.get("/notifications")).body.meta.total, 0);
    await stranger.post("/notifications/read", { id: data[0].id }).expect(200);
    assert.equal((await citizen.post("/notifications/read", { id: data[0].id })).body.data.unread, 1);
    assert.equal((await citizen.post("/notifications/read", {})).body.data.unread, 0);
    // Their own action is not news to them.
    await citizen.post(`/requests/${id}/cancel`).expect(200);
    assert.equal((await citizen.get("/notifications")).body.meta.total, 2);
  });
});

describe("articles", () => {
  const draft = { slug: "draft-guide", kind: "GUIDE", title: localized("Draft"), summary: localized("Not ready"), body: localized(["One"]) };

  it("are public once published, with their services in order", async () => {
    const { data } = (await visitor.get("/articles?kind=GUIDE").expect(200)).body;
    assert.equal(data.length, ARTICLES.filter((a) => a.kind === "GUIDE").length);
    const guide = (await visitor.get("/articles/lost-papers").expect(200)).body.data;
    assert.deepEqual(guide.services.map((s) => s.slug), guide.serviceSlugs);
    await visitor.get("/articles?kind=NEWS").expect(400);
  });

  it("stay hidden until an administrator publishes them, and need proof to be called verified", async () => {
    await citizen.post("/admin/articles", draft).expect(403);
    const { id } = (await admin.post("/admin/articles", draft).expect(201)).body.data;
    await visitor.get("/articles/draft-guide").expect(404);
    const refused = await admin.patch(`/admin/articles/${id}`, { trust: "VERIFIED" }).expect(400);
    assert.equal(refused.body.error.code, "PROOF_REQUIRED");
    await admin.patch(`/admin/articles/${id}`, { isPublished: true, trust: "VERIFIED", verifiedAt: "2026-12-26", sources: [{ title: "Portal", url: "https://www.maroc.ma/" }] }).expect(200);
    await visitor.get("/articles/draft-guide").expect(200);
    await admin.patch(`/admin/articles/${id}`, { sources: [{ title: "x", url: "javascript:alert(1)" }] }).expect(400);
  });
});

describe("contact messages", () => {
  const message = { fullName: "Test Person", email: "person@example.ma", topic: "question", message: "How do I follow my request?" };

  it("reach the administrators, from visitors too", async () => {
    const { reference } = (await visitor.post("/messages", message).expect(201)).body.data;
    assert.match(reference, /^MS-/);
    await visitor.post("/messages", { ...message, topic: "spam" }).expect(400);
    await visitor.post("/messages", { ...message, status: "CLOSED" }).expect(400);
    await citizen.get("/admin/messages").expect(403);
    const { data } = (await admin.get("/admin/messages?status=NEW").expect(200)).body;
    assert.equal(data[0].reference, reference);
    await admin.patch(`/admin/messages/${data[0].id}`, { status: "CLOSED" }).expect(200);
    assert.equal((await admin.get("/admin/messages?status=NEW")).body.meta.total, 0);
  });

  it("are limited per address without blocking it", async () => {
    const results = [];
    for (let i = 0; i < 8; i += 1) results.push((await visitor.post("/messages", message)).status);
    assert.equal(results.at(-1), 429);
    await visitor.get("/categories").expect(200);
  });
});

describe("administration", () => {
  it("edits every part of a service, and can empty the optional ones", async () => {
    const { id } = await findService("passport");
    const filled = { fees: localized("10 DH"), contact: { phone: "+212 5 00 00 00 00" }, audience: localized("Everyone"), eligibility: localized(["One"]) };
    assert.deepEqual((await admin.patch(`/admin/services/${id}`, filled).expect(200)).body.data.fees, filled.fees);
    const emptied = (await admin.patch(`/admin/services/${id}`, { fees: null, contact: null, audience: null, eligibility: emptyList }).expect(200)).body.data;
    assert.deepEqual([emptied.fees, emptied.contact, emptied.audience], [null, null, null]);
    await admin.patch(`/admin/services/${id}`, { sources: [] }).expect(400);
  });

  it("suspends a citizen at once, but no administrator", async () => {
    const target = await signedIn(app);
    await target.get("/users/me").expect(200);
    await citizen.patch(`/admin/users/${target.user.id}`, { isActive: false }).expect(403);
    await admin.patch(`/admin/users/${target.user.id}`, { isActive: false }).expect(200);
    await target.get("/users/me").expect(401);
    await admin.patch(`/admin/users/${admin.user.id}`, { isActive: false }).expect(409);
    await admin.patch(`/admin/users/${target.user.id}`, { isActive: true, role: "ADMIN" }).expect(400);
  });

  it("shows an overview to administrators only", async () => {
    await citizen.get("/admin/overview").expect(403);
    const { data } = (await admin.get("/admin/overview").expect(200)).body;
    assert.equal(Object.values(data.services.byTrust).reduce((a, b) => a + b), await prisma.service.count({ where: { isActive: true } }));
    assert.ok(data.activity.length > 0);
    assert.ok(!JSON.stringify(data).includes("@"), "no email addresses in the overview");
  });
});

describe("assistant suggestions", () => {
  it("points to real services", async () => {
    for (const [question, slug] of [["How do I renew my driving licence?", "driving-licence"], ["je cherche une bourse", "student-scholarship"], ["أريد شهادة الملكية", "ownership-certificate"]]) {
      const { data } = (await visitor.post("/assistant", { question }).expect(200)).body;
      assert.ok(data.services.some((s) => s.slug === slug), `${question}: ${data.services.map((s) => s.slug)}`);
    }
    assert.deepEqual((await visitor.post("/assistant", { question: "xyzzy" })).body.data.services, []);
  });
});
