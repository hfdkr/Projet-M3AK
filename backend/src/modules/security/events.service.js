import prisma from "../../config/database.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { logger } from "../../utils/logger.js";
import { clientIp } from "./client-ip.js";

const PATH_MAX = 200;

/** The path is stored without its query string, which may hold search terms. */
export async function recordEvent(req, type, detail) {
  const event = {
    type,
    ipAddress: clientIp(req),
    method: req.method.slice(0, 8),
    path: `${req.baseUrl}${req.path}`.replace(/[^\x20-\x7E]/g, "?").slice(0, PATH_MAX),
    detail,
  };
  logger.warn("security", event);
  try {
    await prisma.securityEvent.create({ data: event });
  } catch (error) {
    logger.error("security.event_not_stored", { code: error.code ?? error.name });
  }
}

export async function listEvents({ type, ip, ...paging }) {
  const where = { ...(type && { type }), ...(ip && { ipAddress: ip }) };
  const [items, total] = await prisma.$transaction([
    prisma.securityEvent.findMany({ where, orderBy: { createdAt: "desc" }, ...toSkipTake(paging) }),
    prisma.securityEvent.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}
