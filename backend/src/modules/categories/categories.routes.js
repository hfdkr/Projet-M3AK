import { Router } from "express";
import { publicCache } from "../../middleware/cache.middleware.js";
import { listActiveCategories } from "./categories.service.js";

export default Router().get("/", publicCache, async (req, res) => {
  res.json({ success: true, data: await listActiveCategories() });
});
