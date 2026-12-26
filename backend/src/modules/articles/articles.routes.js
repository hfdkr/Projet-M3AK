import { Router } from "express";
import { z } from "zod";
import { publicCache } from "../../middleware/cache.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { slug } from "../../utils/schemas.js";
import { getPublished, KINDS, listPublished } from "./articles.service.js";

export default Router()
  .get("/", publicCache, validate({ query: z.object({ kind: z.enum(KINDS).optional() }) }), async (req, res) => {
    res.json({ success: true, data: await listPublished(req.valid.query.kind) });
  })
  .get("/:slug", publicCache, validate({ params: z.object({ slug }) }), async (req, res) => {
    res.json({ success: true, data: await getPublished(req.valid.params.slug) });
  });
