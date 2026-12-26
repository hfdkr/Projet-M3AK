import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { TRUST_LEVELS } from "../../utils/trust.js";
import * as articles from "../articles/articles.service.js";
import { listMessages, MESSAGE_STATUSES, updateMessage } from "../messages/messages.service.js";
import { email, idParams, localizedList, localizedText, pagination, slug, text } from "../../utils/schemas.js";
import * as categories from "../categories/categories.service.js";
import { STATUSES } from "../requests/request-status.js";
import * as requests from "../requests/requests.service.js";
import securityRoutes from "../security/security.routes.js";
import * as services from "../services/services.service.js";
import { getOverview } from "./overview.service.js";
import { listUsers, setUserActive } from "./users.service.js";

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
// http(s) only: a javascript: link here would run on the citizen's page.
const webAddress = z.url({ protocol: /^https?$/ }).max(300);
/** Where the content comes from and how far it was checked. */
const provenance = {
  sources: z.array(z.strictObject({ title: text(1, 160), url: webAddress })).max(6),
  trust: z.enum(TRUST_LEVELS),
  verifiedAt: z.iso.date().transform((day) => new Date(day)).nullable(),
};
const serviceOptions = {
  ...provenance,
  audience: localizedText(300).nullable(),
  eligibility: localizedList,
  fees: localizedText(300).nullable(),
  contact: z.strictObject({ phone: z.string().regex(/^[+\d][\d\s()-]{1,24}$/).optional(), email: email.optional() }).nullable(),
  officialUrl: webAddress.nullable(),
  isRequestable: z.boolean(),
  isActive: z.boolean(),
  sortOrder,
};
const articleFields = {
  slug,
  kind: z.enum(articles.KINDS),
  title: localizedText(120),
  summary: localizedText(300),
  body: localizedList,
};
const articleOptions = { ...provenance, serviceSlugs: z.array(slug).max(12), isPublished: z.boolean(), sortOrder };
const createSchema = (fields, options) => z.strictObject({ ...fields, ...z.object(options).partial().shape });
const patchSchema = (fields, options) =>
  z.strictObject({ ...fields, ...options }).partial().refine((body) => Object.keys(body).length > 0, "nothing to update");

const pageQuery = z.object(pagination);
const userQuery = z.object({ q: text(1, 80).optional(), ...pagination });
const messageQuery = z.object({ status: z.enum(MESSAGE_STATUSES).optional(), ...pagination });
const requestQuery = z.object({ status: z.enum(STATUSES).optional(), q: text(1, 80).optional(), ...pagination });
const statusBody = z.strictObject({ status: z.enum(STATUSES), note: text(1, 1000).optional() });

const sendPage = (load) => async (req, res) => {
  const { items, meta } = await load(req.valid.query);
  res.json({ success: true, data: items, meta });
};

export default (protection) => Router()
  .use(requireAuth, requireRole("ADMIN"), protection.byIp("admin"))
  .use(securityRoutes(protection))
  .get("/overview", async (req, res) => res.json({ success: true, data: await getOverview() }))

  .get("/users", validate({ query: userQuery }), sendPage(listUsers))
  .patch("/users/:id", validate({ params: idParams, body: z.strictObject({ isActive: z.boolean() }) }), async (req, res) => {
    res.json({ success: true, data: await setUserActive(req.valid.params.id, req.valid.body.isActive) });
  })

  .get("/messages", validate({ query: messageQuery }), sendPage(listMessages))
  .patch("/messages/:id", validate({ params: idParams, body: z.strictObject({ status: z.enum(MESSAGE_STATUSES) }) }), async (req, res) => {
    res.json({ success: true, data: await updateMessage(req.valid.params.id, req.valid.body.status) });
  })

  .get("/articles", validate({ query: pageQuery }), sendPage(articles.listAllArticles))
  .post("/articles", validate({ body: createSchema(articleFields, articleOptions) }), async (req, res) => {
    res.status(201).json({ success: true, data: await articles.createArticle(req.valid.body) });
  })
  .patch("/articles/:id", validate({ params: idParams, body: patchSchema(articleFields, articleOptions) }), async (req, res) => {
    res.json({ success: true, data: await articles.updateArticle(req.valid.params.id, req.valid.body) });
  })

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
