import supertest from "supertest";
import { CATALOGUE } from "../prisma/catalogue.js";
import { seedCatalogue } from "../prisma/seed.js";
import { createApp } from "../src/app.js";
import prisma from "../src/config/database.js";
import env from "../src/config/env.js";
import { hashPassword } from "../src/modules/auth/password.js";

export { CATALOGUE, createApp, prisma };
export const ORIGIN = env.APP_ORIGIN;
export const PASSWORD = "a long test password";

// These tests empty the database. Refuse anything not clearly made for that.
const target = new URL(env.DATABASE_URL);
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
if (!env.isTest || !isLocal || !/test/.test(target.pathname)) {
  throw new Error("Tests need NODE_ENV=test and a local DATABASE_URL whose database name contains 'test'");
}

export async function resetDatabase() {
  await prisma.$executeRaw`TRUNCATE users, sessions, service_requests, request_status_history, services, categories,
    blocked_ips, security_events, rate_counters RESTART IDENTITY CASCADE`;
  await seedCatalogue();
}

/** A browser-like client: keeps cookies and sends the site's Origin. */
export function client(app) {
  const agent = supertest.agent(app);
  const write = (method) => (path, body) => agent[method](`/api/v1${path}`).set("Origin", ORIGIN).send(body);
  return { agent, get: (path) => agent.get(`/api/v1${path}`), post: write("post"), patch: write("patch") };
}

let counter = 0;
export const uniqueEmail = () => `person${(counter += 1)}@example.ma`;

/** Inserted directly: the registration limit is tested on its own. */
export async function signedIn(app, role = "CITIZEN") {
  const email = uniqueEmail();
  const user = await prisma.user.create({ data: { email, fullName: `Test ${role}`, role, passwordHash: await hashPassword(PASSWORD) } });
  const api = client(app);
  await api.post("/auth/login", { email, password: PASSWORD }).expect(200);
  return { ...api, user, email };
}

export const findService = (slug) => prisma.service.findUniqueOrThrow({ where: { slug } });

export async function requestBody(slug = "birth-certificate") {
  const { id } = await findService(slug);
  return {
    serviceId: id,
    submissionId: crypto.randomUUID(),
    details: "I need a full copy for a school file.",
    contactPhone: "+212 612 345 678",
    city: "Agadir",
  };
}
