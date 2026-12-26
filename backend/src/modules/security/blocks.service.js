import prisma from "../../config/database.js";
import env from "../../config/env.js";
import { notFound } from "../../utils/errors.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
/** Abuse that comes back within this time lengthens the next block. */
const ESCALATION_MEMORY_MS = DAY_MS;
const BLOCK_RETENTION_MS = 90 * DAY_MS;
const EVENT_RETENTION_MS = 30 * DAY_MS;

export const blockDurationMs = (blockCount) =>
  Math.min(env.IP_BLOCK_MINUTES * 2 ** Math.min(blockCount - 1, 20), env.IP_BLOCK_MAX_MINUTES) * MINUTE_MS;

export async function blockIp(ipAddress, { reason, requestCount }) {
  const now = new Date();
  const previous = await prisma.blockedIp.findUnique({ where: { ipAddress } });
  // Several requests may cross the limit together: one offence, one block.
  if (previous?.status === "ACTIVE" && previous.expiresAt > now) return previous;
  const isRepeat = previous?.status !== "RELEASED" && previous && now - previous.expiresAt < ESCALATION_MEMORY_MS;
  const blockCount = isRepeat ? previous.blockCount + 1 : 1;
  const block = {
    reason,
    requestCount,
    blockCount,
    status: "ACTIVE",
    lastSeenAt: now,
    blockedAt: now,
    expiresAt: new Date(now.getTime() + blockDurationMs(blockCount)),
  };
  return prisma.blockedIp.upsert({ where: { ipAddress }, create: { ipAddress, ...block }, update: block });
}

export const listActiveBlocks = () =>
  prisma.blockedIp.findMany({
    where: { status: "ACTIVE", expiresAt: { gt: new Date() } },
    select: { ipAddress: true, expiresAt: true },
    orderBy: { blockedAt: "desc" },
    take: 10_000,
  });

export async function listBlocks({ status, ...paging }) {
  await markExpired();
  const where = status ? { status } : {};
  const [items, total] = await prisma.$transaction([
    prisma.blockedIp.findMany({ where, orderBy: { blockedAt: "desc" }, ...toSkipTake(paging) }),
    prisma.blockedIp.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}

/** Also clears the counters, or the next request would block the address again. */
export async function releaseBlock(where) {
  const block = await prisma.blockedIp.findUnique({ where });
  if (!block) throw notFound("Address not found");
  const [released] = await prisma.$transaction([
    prisma.blockedIp.update({ where, data: { status: "RELEASED", expiresAt: new Date() } }),
    prisma.rateCounter.deleteMany({ where: { key: { endsWith: `:${block.ipAddress}` } } }),
  ]);
  return released;
}

const markExpired = () =>
  prisma.blockedIp.updateMany({ where: { status: "ACTIVE", expiresAt: { lte: new Date() } }, data: { status: "EXPIRED" } });

/** Expiry works without this job; it tidies statuses and enforces retention. */
export async function cleanUpSecurityData() {
  const now = Date.now();
  await markExpired();
  await prisma.rateCounter.deleteMany({ where: { expiresAt: { lte: new Date(now) } } });
  await prisma.securityEvent.deleteMany({ where: { createdAt: { lt: new Date(now - EVENT_RETENTION_MS) } } });
  await prisma.blockedIp.deleteMany({ where: { status: { not: "ACTIVE" }, updatedAt: { lt: new Date(now - BLOCK_RETENTION_MS) } } });
}
