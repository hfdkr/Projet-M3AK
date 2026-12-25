import { Router } from "express";
import prisma from "../../config/database.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { OPEN_STATUSES } from "../requests/request-status.js";
import { listOwnRequests } from "../requests/requests.service.js";

const RECENT_COUNT = 5;

async function getDashboard(userId) {
  const [recent, groups] = await Promise.all([
    listOwnRequests(userId, { page: 1, pageSize: RECENT_COUNT }),
    prisma.serviceRequest.groupBy({ by: ["status"], where: { userId }, _count: { _all: true } }),
  ]);
  const countOf = (statuses) => groups.filter((g) => statuses.includes(g.status)).reduce((sum, g) => sum + g._count._all, 0);
  return {
    recentRequests: recent.items,
    counts: {
      total: recent.meta.total,
      open: countOf(OPEN_STATUSES),
      actionRequired: countOf(["ACTION_REQUIRED"]),
      completed: countOf(["COMPLETED"]),
    },
  };
}

export default Router().get("/", requireAuth, async (req, res) => {
  res.json({ success: true, data: await getDashboard(req.user.id) });
});
