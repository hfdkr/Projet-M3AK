import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PASSWORD, client, createApp, prisma, resetDatabase, signedIn, uniqueEmail } from "./helpers.js";

const app = createApp();
before(resetDatabase);
after(() => prisma.$disconnect());

const account = () => ({ fullName: "Amina Test", email: uniqueEmail(), password: PASSWORD });

describe("registration", () => {
  it("creates a citizen, signs them in and never returns the hash", async () => {
    const api = client(app);
    const res = await api.post("/auth/register", account()).expect(201);
    assert.equal(res.body.data.user.role, "CITIZEN");
    assert.equal(res.body.data.user.isOnboarded, false);
    assert.doesNotMatch(JSON.stringify(res.body), /hash|argon/i);
    const [cookie] = res.headers["set-cookie"];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    const me = await api.get("/auth/me").expect(200);
    assert.equal(me.body.data.user.fullName, "Amina Test");
  });

  it("stores an Argon2id hash and only a digest of the session token", async () => {
    const body = account();
    const res = await client(app).post("/auth/register", body).expect(201);
    const user = await prisma.user.findUnique({ where: { email: body.email }, include: { sessions: true } });
    assert.match(user.passwordHash, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    const token = res.headers["set-cookie"][0].match(/m3ak_session=([^;]+)/)[1];
    assert.notEqual(user.sessions[0].tokenHash, token);
  });

  it("ignores a role sent by the client", async () => {
    const res = await client(app).post("/auth/register", { ...account(), role: "ADMIN" }).expect(201);
    assert.equal(res.body.data.user.role, "CITIZEN");
  });

  it("refuses a duplicate email whatever its case", async () => {
    const body = account();
    await client(app).post("/auth/register", body).expect(201);
    const res = await client(app).post("/auth/register", { ...body, email: body.email.toUpperCase() }).expect(409);
    assert.equal(res.body.error.code, "EMAIL_TAKEN");
  });

  it("names the invalid fields", async () => {
    const res = await client(app).post("/auth/register", { fullName: "", email: "nope", password: "short" }).expect(400);
    assert.deepEqual(res.body.error.details.map((d) => d.field).sort(), ["email", "fullName", "password"]);
  });
});

describe("login and logout", () => {
  it("gives the same answer for a wrong password and an unknown email", async () => {
    const { email } = await signedIn(app);
    const wrong = await client(app).post("/auth/login", { email, password: "not the password" }).expect(401);
    const unknown = await client(app).post("/auth/login", { email: uniqueEmail(), password: PASSWORD }).expect(401);
    assert.deepEqual(wrong.body, unknown.body);
  });

  it("refuses a disabled account and drops its open sessions", async () => {
    const { get, email, user } = await signedIn(app);
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    await get("/users/me").expect(401);
    await client(app).post("/auth/login", { email, password: PASSWORD }).expect(401);
  });

  it("revokes the session on the server at logout", async () => {
    const { email } = await signedIn(app);
    const { post } = client(app);
    const login = await post("/auth/login", { email, password: PASSWORD }).expect(200);
    const [cookie] = login.headers["set-cookie"][0].split(";");
    await client(app).get("/users/me").set("Cookie", cookie).expect(200);
    await post("/auth/logout").expect(204);
    await client(app).get("/users/me").set("Cookie", cookie).expect(401);
  });

  it("refuses an expired session", async () => {
    const { get, user } = await signedIn(app);
    await prisma.$executeRaw`UPDATE sessions SET created_at = now() - interval '8 days', expires_at = now() - interval '1 second' WHERE user_id = ${user.id}::uuid`;
    await get("/users/me").expect(401);
  });

  it("changing the password ends the other sessions", async () => {
    const first = await signedIn(app);
    const second = client(app);
    await second.post("/auth/login", { email: first.email, password: PASSWORD }).expect(200);
    await first.post("/auth/password", { currentPassword: "wrong one here", password: "another long password" }).expect(400);
    await first.post("/auth/password", { currentPassword: PASSWORD, password: "another long password" }).expect(204);
    await first.get("/users/me").expect(200);
    await second.get("/users/me").expect(401);
  });
});

describe("profile", () => {
  it("updates allowed fields and rejects the others", async () => {
    const { patch } = await signedIn(app);
    const res = await patch("/users/me", { city: "Rabat", phone: "0612-345-678", isOnboarded: true }).expect(200);
    assert.equal(res.body.data.user.phone, "0612345678");
    assert.equal(res.body.data.user.isOnboarded, true);
    for (const body of [{ role: "ADMIN" }, { email: "x@example.ma" }, { passwordHash: "x" }, { phone: "123" }, {}]) {
      await patch("/users/me", body).expect(400);
    }
  });
});
