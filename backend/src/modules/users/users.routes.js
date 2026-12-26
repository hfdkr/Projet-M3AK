import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { phone, text } from "../../utils/schemas.js";
import { toPublicUser, updateProfile } from "./users.service.js";

const profileBody = z
  .strictObject({
    fullName: text(2, 120),
    phone: phone.nullable(),
    city: text(2, 80).nullable(),
    isOnboarded: z.literal(true),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, "nothing to update");

export default Router()
  .use(requireAuth)
  .get("/me", (req, res) => res.json({ success: true, data: { user: toPublicUser(req.user) } }))
  .patch("/me", validate({ body: profileBody }), async (req, res) => {
    res.json({ success: true, data: { user: await updateProfile(req.user.id, req.valid.body) } });
  });
