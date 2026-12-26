import prisma from "../../config/database.js";
import { conflict } from "../../utils/errors.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { deleteUserSessions } from "../auth/session.service.js";

const SELECT = { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true, _count: { select: { requests: true } } };

export async function listUsers({ q, ...paging }) {
  const contains = { contains: q, mode: "insensitive" };
  const where = q ? { OR: [{ fullName: contains }, { email: contains }] } : {};
  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, select: SELECT, ...toSkipTake(paging) }),
    prisma.user.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}

/** Citizens only: administrators are managed on the server, never from the site. */
export async function setUserActive(id, isActive) {
  return prisma.$transaction(async (tx) => {
    const { role } = await tx.user.findUniqueOrThrow({ where: { id }, select: { role: true } });
    if (role === "ADMIN") throw conflict("ADMIN_ACCOUNT", "Administrator accounts cannot be changed here");
    if (!isActive) await deleteUserSessions(id, tx);
    return tx.user.update({ where: { id }, data: { isActive }, select: SELECT });
  });
}
