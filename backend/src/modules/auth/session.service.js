import { createHash, randomBytes } from "node:crypto";
import prisma from "../../config/database.js";
import { SESSION_DAYS } from "./session.cookie.js";

const digest = (token) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await prisma.session.create({ data: { tokenHash: digest(token), userId, expiresAt } });
  return token;
}

export async function findSessionUser(token) {
  const session = await prisma.session.findUnique({
    where: { tokenHash: digest(token) },
    include: { user: { omit: { passwordHash: true } } },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive) return null;
  return session.user;
}

export const deleteSession = (token) => prisma.session.deleteMany({ where: { tokenHash: digest(token) } });
export const deleteUserSessions = (userId, db = prisma) => db.session.deleteMany({ where: { userId } });
export const deleteExpiredSessions = () => prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } });
