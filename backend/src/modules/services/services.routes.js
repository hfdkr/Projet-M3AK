import { Router } from "express";
import { z } from "zod";
import { publicCache } from "../../middleware/cache.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { pagination, slug, text } from "../../utils/schemas.js";
import { countView, mostViewed } from "./service-usage.js";
import { getService, listServices } from "./services.service.js";

const isOne = z.literal("1").optional();
const listQuery = z.object({ category: slug.optional(), q: text(0, 80).optional(), online: isOne, verified: isOne, ...pagination });

export default (protection) => {
  const limitSearch = protection.byIp("search");
  return Router()
    .get("/", publicCache, validate({ query: listQuery }), (req, res, next) => (req.valid.query.q ? limitSearch(req, res, next) : next()), async (req, res) => {
      const { items, meta } = await listServices(req.valid.query);
      res.json({ success: true, data: items, meta });
    })
    .get("/popular", publicCache, async (req, res) => res.json({ success: true, data: await mostViewed() }))
    .post("/:slug/views", protection.byIp("view"), validate({ params: z.object({ slug }) }), async (req, res) => {
      await countView(req.valid.params.slug);
      res.status(204).end();
    })
    // UUIDs also match the slug pattern.
    .get("/:id", publicCache, validate({ params: z.object({ id: slug }) }), async (req, res) => {
      res.json({ success: true, data: await getService(req.valid.params.id) });
    });
};
