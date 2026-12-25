import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { email, newPassword, text } from "../../utils/schemas.js";
import * as controller from "./auth.controller.js";

const registerBody = z.object({ fullName: text(2, 120), email, password: newPassword });
const loginBody = z.object({ email, password: z.string().min(1).max(128) });
const passwordBody = z.object({ currentPassword: z.string().min(1).max(128), password: newPassword });

export default (protection) =>
  Router()
    .post("/register", protection.byIp("register"), validate({ body: registerBody }), controller.register)
    .post("/login", protection.login, validate({ body: loginBody }), controller.login(protection))
    .post("/logout", controller.logout)
    .get("/me", controller.me)
    .post("/password", requireAuth, protection.byUser("changePassword"), validate({ body: passwordBody }), controller.changePassword);
