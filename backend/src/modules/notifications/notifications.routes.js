import { Router } from "express";
import { z } from "zod";
import prisma from "../../config/database.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { pagination } from "../../utils/schemas.js";

const SELECT = {
  id: true, status: true, readAt: true, createdAt: true,
  request: { select: { id: true, reference: true, service: { select: { name: true } } } },
};
const readBody = z.strictObject({ id: z.uuid().optional() });
const countUnread = (userId) => prisma.notification.count({ where: { userId, readAt: null } });

export default Router()
  .use(requireAuth)
  .get("/", validate({ query: z.object(pagination) }), async (req, res) => {
    const where = { userId: req.user.id };
    const [items, total, unread] = await Promise.all([
      prisma.notification.findMany({ where, orderBy: { createdAt: "desc" }, select: SELECT, ...toSkipTake(req.valid.query) }),
      prisma.notification.count({ where }),
      countUnread(req.user.id),
    ]);
    res.json({ success: true, data: items, meta: { ...toMeta(req.valid.query, total), unread } });
  })
  /** One notification with an id, every notification without. */
  .post("/read", validate({ body: readBody }), async (req, res) => {
    const { id } = req.valid.body;
    await prisma.notification.updateMany({ where: { userId: req.user.id, readAt: null, ...(id && { id }) }, data: { readAt: new Date() } });
    res.json({ success: true, data: { unread: await countUnread(req.user.id) } });
  });
