import prisma from "../../config/database.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { createReference } from "../../utils/reference.js";

export const TOPICS = Object.freeze(["question", "problem", "content", "privacy", "other"]);
export const MESSAGE_STATUSES = Object.freeze(["NEW", "IN_PROGRESS", "CLOSED"]);

export const createMessage = (userId, fields) =>
  prisma.supportMessage.create({ data: { ...fields, userId, reference: createReference("MS") }, select: { reference: true } });

export async function listMessages({ status, ...paging }) {
  const where = status ? { status } : {};
  const [items, total] = await prisma.$transaction([
    prisma.supportMessage.findMany({ where, orderBy: { createdAt: "desc" }, omit: { userId: true }, ...toSkipTake(paging) }),
    prisma.supportMessage.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}

export const updateMessage = (id, status) => prisma.supportMessage.update({ where: { id }, data: { status }, omit: { userId: true } });
