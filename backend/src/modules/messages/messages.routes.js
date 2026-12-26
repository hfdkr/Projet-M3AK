import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middleware/validate.middleware.js";
import { email, text } from "../../utils/schemas.js";
import { createMessage, TOPICS } from "./messages.service.js";

const body = z.strictObject({ fullName: text(2, 120), email, topic: z.enum(TOPICS), message: text(10, 2000) });

/** Open to visitors: someone who cannot sign in is the person who most needs to write. */
export default (protection) =>
  Router().post("/", protection.byIp("contact"), validate({ body }), async (req, res) => {
    res.status(201).json({ success: true, data: await createMessage(req.user?.id ?? null, req.valid.body) });
  });
