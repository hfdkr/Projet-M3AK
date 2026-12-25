import { randomInt } from "node:crypto";
import prisma from "../../config/database.js";
import { badRequest, conflict, notFound } from "../../utils/errors.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { PUBLIC_CATEGORY } from "../categories/categories.service.js";
import { ADMIN_TRANSITIONS, CITIZEN_CANCELLABLE, NOTE_REQUIRED } from "./request-status.js";

const SERVICE = { select: { id: true, slug: true, name: true, category: { select: PUBLIC_CATEGORY } } };
const SUMMARY = { id: true, reference: true, status: true, createdAt: true, updatedAt: true, service: SERVICE };
// Citizens see what changed and why, never which administrator did it.
const HISTORY = { orderBy: { createdAt: "asc" }, select: { id: true, fromStatus: true, toStatus: true, note: true, createdAt: true } };
const DETAIL = { ...SUMMARY, details: true, contactPhone: true, city: true, history: HISTORY };

// No 0/O or 1/I: references get read aloud and copied by hand.
const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const createReference = () =>
  `M3-${Array.from({ length: 8 }, () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]).join("")}`;

const withCancelFlag = (request) => ({ ...request, canCancel: CITIZEN_CANCELLABLE.includes(request.status) });

export async function createRequest(userId, { serviceId, ...fields }) {
  const service = await prisma.service.findFirst({
    where: { id: serviceId, isActive: true, category: { isActive: true } },
    select: { isRequestable: true },
  });
  if (!service) throw notFound("Service not found");
  if (!service.isRequestable) throw conflict("NOT_REQUESTABLE", "This service does not take online requests");
  try {
    // Nested writes run in one transaction: a request never exists without its history.
    const request = await prisma.serviceRequest.create({
      data: {
        ...fields,
        serviceId,
        userId,
        reference: createReference(),
        history: { create: { toStatus: "SUBMITTED", changedById: userId } },
      },
      select: DETAIL,
    });
    return { request: withCancelFlag(request), isNew: true };
  } catch (error) {
    if (error.code !== "P2002") throw error;
    const existing = await prisma.serviceRequest.findUnique({
      where: { userId_submissionId: { userId, submissionId: fields.submissionId } },
      select: DETAIL,
    });
    if (!existing) throw error;
    return { request: withCancelFlag(existing), isNew: false };
  }
}

export async function listOwnRequests(userId, { status, ...paging }) {
  const where = { userId, ...(status && { status }) };
  const [items, total] = await prisma.$transaction([
    prisma.serviceRequest.findMany({ where, orderBy: { createdAt: "desc" }, select: SUMMARY, ...toSkipTake(paging) }),
    prisma.serviceRequest.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}

/** Someone else's request looks exactly like one that does not exist. */
export async function getOwnRequest(userId, id) {
  const request = await prisma.serviceRequest.findFirst({ where: { id, userId }, select: DETAIL });
  if (!request) throw notFound("Request not found");
  return withCancelFlag(request);
}

/** The status is part of the WHERE clause, so two simultaneous changes cannot both succeed. */
async function moveStatus({ id, from, to, note, changedById }) {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.serviceRequest.updateMany({ where: { id, status: from }, data: { status: to } });
    if (count === 0) throw conflict("STATUS_CHANGED", "The request changed in the meantime. Reload it.");
    await tx.requestStatusHistory.create({ data: { requestId: id, fromStatus: from, toStatus: to, note, changedById } });
  });
}

export async function cancelOwnRequest(userId, id) {
  const { status } = await getOwnRequest(userId, id);
  if (!CITIZEN_CANCELLABLE.includes(status)) throw conflict("NOT_CANCELLABLE", "This request can no longer be cancelled");
  await moveStatus({ id, from: status, to: "CANCELLED", changedById: userId });
  return getOwnRequest(userId, id);
}

export async function listAllRequests({ status, q, ...paging }) {
  const contains = { contains: q, mode: "insensitive" };
  const where = {
    ...(status && { status }),
    ...(q && { OR: [{ reference: contains }, { user: { fullName: contains } }, { user: { email: contains } }] }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.serviceRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: { ...SUMMARY, user: { select: { id: true, fullName: true } } },
      ...toSkipTake(paging),
    }),
    prisma.serviceRequest.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}

export async function getAnyRequest(id) {
  const request = await prisma.serviceRequest.findUnique({
    where: { id },
    select: {
      ...DETAIL,
      user: { select: { id: true, fullName: true, email: true } },
      history: { ...HISTORY, select: { ...HISTORY.select, changedBy: { select: { fullName: true, role: true } } } },
    },
  });
  if (!request) throw notFound("Request not found");
  return { ...request, allowedStatuses: ADMIN_TRANSITIONS[request.status] };
}

export async function updateStatus(adminId, id, { status, note }) {
  const current = await getAnyRequest(id);
  if (!current.allowedStatuses.includes(status)) {
    throw conflict("INVALID_TRANSITION", `A request cannot go from ${current.status} to ${status}`);
  }
  if (NOTE_REQUIRED.includes(status) && !note) throw badRequest("NOTE_REQUIRED", "Explain this decision to the citizen");
  await moveStatus({ id, from: current.status, to: status, note, changedById: adminId });
  return getAnyRequest(id);
}
