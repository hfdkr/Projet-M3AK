import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middleware/validate.middleware.js";
import { idParams, pagination } from "../../utils/schemas.js";
import { listBlocks, releaseBlock } from "./blocks.service.js";
import { listEvents, recordEvent } from "./events.service.js";

const EVENT_TYPES = ["LOGIN_FAILED", "ACCESS_DENIED", "SUSPICIOUS_REQUEST", "RATE_LIMITED", "IP_BLOCKED", "IP_UNBLOCKED"];
const blockQuery = z.object({ status: z.enum(["ACTIVE", "EXPIRED", "RELEASED"]).optional(), ...pagination });
const eventQuery = z.object({
  type: z.enum(EVENT_TYPES).optional(),
  ip: z.string().regex(/^[0-9a-fA-F:./]{2,49}$/).optional(),
  ...pagination,
});

/** Mounted under /admin, behind requireRole("ADMIN"). */
export default (protection) =>
  Router()
    .get("/blocked-ips", validate({ query: blockQuery }), async (req, res) => {
      const { items, meta } = await listBlocks(req.valid.query);
      res.json({ success: true, data: items, meta });
    })
    .post("/blocked-ips/:id/release", validate({ params: idParams }), async (req, res) => {
      const block = await releaseBlock({ id: req.valid.params.id });
      protection.forgetBlock(block.ipAddress);
      await recordEvent(req, "IP_UNBLOCKED", block.ipAddress);
      res.json({ success: true, data: block });
    })
    .get("/security-events", validate({ query: eventQuery }), async (req, res) => {
      const { items, meta } = await listEvents(req.valid.query);
      res.json({ success: true, data: items, meta });
    });
