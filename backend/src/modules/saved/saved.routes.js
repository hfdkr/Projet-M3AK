import { Router } from "express";
import { z } from "zod";
import prisma from "../../config/database.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { conflict, notFound } from "../../utils/errors.js";
import { SUMMARY, VISIBLE } from "../services/services.service.js";

const MAX_SAVED = 100;
const params = z.object({ serviceId: z.uuid() });

/** A service hidden by an administrator disappears from the list and returns if it is shown again. */
async function listSaved(userId) {
  const rows = await prisma.savedService.findMany({
    where: { userId, service: VISIBLE },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, service: { select: SUMMARY } },
  });
  return rows.map(({ createdAt, service }) => ({ ...service, savedAt: createdAt }));
}

async function save(userId, serviceId) {
  const service = await prisma.service.findFirst({ where: { id: serviceId, ...VISIBLE }, select: { id: true } });
  if (!service) throw notFound("Service not found");
  if ((await prisma.savedService.count({ where: { userId } })) >= MAX_SAVED) {
    throw conflict("SAVED_LIMIT", "Remove a saved service before adding another");
  }
  await prisma.savedService.createMany({ data: { userId, serviceId }, skipDuplicates: true });
}

export default Router()
  .use(requireAuth)
  .get("/", async (req, res) => res.json({ success: true, data: await listSaved(req.user.id) }))
  .put("/:serviceId", validate({ params }), async (req, res) => {
    await save(req.user.id, req.valid.params.serviceId);
    res.json({ success: true, data: { saved: true } });
  })
  .delete("/:serviceId", validate({ params }), async (req, res) => {
    await prisma.savedService.deleteMany({ where: { userId: req.user.id, serviceId: req.valid.params.serviceId } });
    res.json({ success: true, data: { saved: false } });
  });
