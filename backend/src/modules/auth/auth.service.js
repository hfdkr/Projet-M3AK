import prisma from "../../config/database.js";
import { badRequest, conflict, unauthorized } from "../../utils/errors.js";
import { toPublicUser } from "../users/users.service.js";
import { hashPassword, verifyPassword } from "./password.js";
import { createSession, deleteUserSessions } from "./session.service.js";

/** Always creates a CITIZEN. Administrators come from scripts/create-admin.js only. */
export async function register({ fullName, email, password }) {
  const passwordHash = await hashPassword(password);
  try {
    const user = await prisma.user.create({ data: { fullName, email, passwordHash, role: "CITIZEN" } });
    return { user: toPublicUser(user), token: await createSession(user.id) };
  } catch (error) {
    if (error.code === "P2002") throw conflict("EMAIL_TAKEN", "An account already uses this email");
    throw error;
  }
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const matches = await verifyPassword(user?.passwordHash, password);
  if (!matches || !user.isActive) throw unauthorized("INVALID_CREDENTIALS", "Email or password is not correct");
  return { user: toPublicUser(user), token: await createSession(user.id) };
}

/** Ends every session, then opens a new one for the current device. */
export async function changePassword(userId, { currentPassword, password }) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(user.passwordHash, currentPassword))) {
    throw badRequest("WRONG_PASSWORD", "The current password is not correct");
  }
  const passwordHash = await hashPassword(password);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { passwordHash } });
    await deleteUserSessions(userId, tx);
  });
  return createSession(userId);
}
