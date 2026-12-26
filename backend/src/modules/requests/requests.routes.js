import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { idParams, pagination, phone, text } from "../../utils/schemas.js";
import { STATUSES } from "./request-status.js";
import * as requests from "./requests.service.js";

const createBody = z.object({ serviceId: z.uuid(), submissionId: z.uuid(), details: text(10, 2000), contactPhone: phone, city: text(2, 80) });
const listQuery = z.object({ status: z.enum(STATUSES).optional(), ...pagination });

export default (protection) =>
  Router()
    .use(requireAuth)
    .post("/", protection.byUser("createRequest"), validate({ body: createBody }), async (req, res) => {
      const { request, isNew } = await requests.createRequest(req.user.id, req.valid.body);
      res.status(isNew ? 201 : 200).json({ success: true, data: request });
    })
    .get("/my", validate({ query: listQuery }), async (req, res) => {
      const { items, meta } = await requests.listOwnRequests(req.user.id, req.valid.query);
      res.json({ success: true, data: items, meta });
    })
    .get("/:id", validate({ params: idParams }), async (req, res) => {
      res.json({ success: true, data: await requests.getOwnRequest(req.user.id, req.valid.params.id) });
    })
    .post("/:id/cancel", validate({ params: idParams }), async (req, res) => {
      res.json({ success: true, data: await requests.cancelOwnRequest(req.user.id, req.valid.params.id) });
    });
