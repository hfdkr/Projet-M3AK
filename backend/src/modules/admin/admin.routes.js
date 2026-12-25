import { Router } from "express";
import { z } from "zod";
import prisma from "../../config/database.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { idParams, localizedList, localizedText, pagination, slug, text } from "../../utils/schemas.js";
import * as categories from "../categories/categories.service.js";
import { STATUSES } from "../requests/request-status.js";
import * as requests from "../requests/requests.service.js";
import securityRoutes from "../security/security.routes.js";
import * as services from "../services/services.service.js";

const sortOrder = z.number().int().min(0).max(10_000);
const categoryFields = {
  slug: slug.max(60),
  name: localizedText(80),
  description: localizedText(300),
  icon: z.string().regex(/^[a-z-]{2,40}$/),
};
const categoryOptions = { sortOrder, isActive: z.boolean() };
const serviceFields = {
  slug,
  categoryId: z.uuid(),
  name: localizedText(120),
  summary: localizedText(300),
  requirements: localizedList,
  steps: localizedList,
};
const serviceOptions = {
  // http(s) only: a javascript: link here would run on the citizen's page.
  officialUrl: z.url({ protocol: /^https?$/ }).max(300).nullable(),
  isRequestable: z.boolean(),
  isActive: z.boolean(),
  sortOrder,
};
const createSchema = (fields, options) => z.strictObject({ ...fields, ...z.object(options).partial().shape });
const patchSchema = (fields, options) =>
  z.strictObject({ ...fields, ...options }).partial().refine((body) => Object.keys(body).length > 0, "nothing to update");

const pageQuery = z.object(pagination);
const requestQuery = z.object({ status: z.enum(STATUSES).optional(), q: text(1, 80).optional(), ...pagination });
const statusBody = z.strictObject({ status: z.enum(STATUSES), note: text(1, 1000).optional() });

async function listUsers(paging) {
  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true, _count: { select: { requests: true } } },
      ...toSkipTake(paging),
    }),
    prisma.user.count(),
  ]);
  return { items, meta: toMeta(paging, total) };
}

const sendPage = (load) => async (req, res) => {
  const { items, meta } = await load(req.valid.query);
  res.json({ success: true, data: items, meta });
};

export default (protection) => Router()
  .use(requireAuth, requireRole("ADMIN"), protection.byIp("admin"))
  .use(securityRoutes(protection))
  .get("/users", validate({ query: pageQuery }), sendPage(listUsers))

  .get("/requests", validate({ query: requestQuery }), sendPage(requests.listAllRequests))
  .get("/requests/:id", validate({ params: idParams }), async (req, res) => {
    res.json({ success: true, data: await requests.getAnyRequest(req.valid.params.id) });
  })
  .patch("/requests/:id/status", validate({ params: idParams, body: statusBody }), async (req, res) => {
    res.json({ success: true, data: await requests.updateStatus(req.user.id, req.valid.params.id, req.valid.body) });
  })

  .get("/categories", async (req, res) => res.json({ success: true, data: await categories.listAllCategories() }))
  .post("/categories", validate({ body: createSchema(categoryFields, categoryOptions) }), async (req, res) => {
    res.status(201).json({ success: true, data: await categories.createCategory(req.valid.body) });
  })
  .patch("/categories/:id", validate({ params: idParams, body: patchSchema(categoryFields, categoryOptions) }), async (req, res) => {
    res.json({ success: true, data: await categories.updateCategory(req.valid.params.id, req.valid.body) });
  })

  .get("/services", validate({ query: pageQuery }), sendPage(services.listAllServices))
  .post("/services", validate({ body: createSchema(serviceFields, serviceOptions) }), async (req, res) => {
    res.status(201).json({ success: true, data: await services.createService(req.valid.body) });
  })
  .patch("/services/:id", validate({ params: idParams, body: patchSchema(serviceFields, serviceOptions) }), async (req, res) => {
    res.json({ success: true, data: await services.updateService(req.valid.params.id, req.valid.body) });
  });
