import prisma from "../../config/database.js";
import { OPEN_STATUSES } from "../requests/request-status.js";
import { mostViewed } from "../services/service-usage.js";

const DAY_MS = 86_400_000;
const WAITING = ["SUBMITTED", "IN_REVIEW"];

export async function getOverview() {
  const [byStatus, byTrust, openRequests, oldest, newMessages, users, activeBlocks, dayEvents, activity, popular] = await Promise.all([
    prisma.serviceRequest.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.service.groupBy({ by: ["trust"], where: { isActive: true }, _count: { _all: true } }),
    prisma.serviceRequest.count({ where: { status: { in: OPEN_STATUSES } } }),
    prisma.serviceRequest.findFirst({ where: { status: { in: WAITING } }, orderBy: { createdAt: "asc" }, select: { id: true, reference: true, createdAt: true } }),
    prisma.supportMessage.count({ where: { status: "NEW" } }),
    prisma.user.count(),
    prisma.blockedIp.count({ where: { status: "ACTIVE", expiresAt: { gt: new Date() } } }),
    prisma.securityEvent.count({ where: { createdAt: { gte: new Date(Date.now() - DAY_MS) } } }),
    prisma.requestStatusHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, toStatus: true, createdAt: true, changedBy: { select: { fullName: true } }, request: { select: { id: true, reference: true, service: { select: { name: true } } } } },
    }),
    mostViewed(5),
  ]);
  const tally = (rows, key) => Object.fromEntries(rows.map((row) => [row[key], row._count._all]));
  return {
    requests: { byStatus: tally(byStatus, "status"), open: openRequests, oldestWaiting: oldest },
    services: { byTrust: tally(byTrust, "trust"), popular },
    newMessages, users, security: { activeBlocks, dayEvents }, activity,
  };
}
