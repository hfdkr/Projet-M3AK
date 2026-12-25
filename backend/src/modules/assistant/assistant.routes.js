import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middleware/validate.middleware.js";
import { text } from "../../utils/schemas.js";
import { ask } from "./assistant.service.js";

const turn = z.object({ question: text(1, 500), answer: text(1, 3000) });
const askBody = z.object({
  question: text(1, 500),
  history: z.array(turn).max(5).default([]),
  lang: z.enum(["en", "fr", "ar"]).default("en"),
});

export default (protection) =>
  Router().post("/", protection.byIp("assistant"), validate({ body: askBody }), async (req, res) => {
    res.json({ success: true, data: await ask(req.valid.body) });
  });
