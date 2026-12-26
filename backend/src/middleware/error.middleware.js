import env from "../config/env.js";
import { isConnectionError, isQueryTimeout } from "../utils/database-errors.js";
import { HttpError, notFound } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

const RETRY_AFTER_SECONDS = "5";
const BODY_ERRORS = {
  "entity.parse.failed": new HttpError(400, "INVALID_JSON", "The request body is not valid JSON"),
  "entity.too.large": new HttpError(413, "BODY_TOO_LARGE", "The request body is too large"),
  "encoding.unsupported": new HttpError(415, "UNSUPPORTED_ENCODING", "Unsupported content encoding"),
  "charset.unsupported": new HttpError(415, "UNSUPPORTED_ENCODING", "Unsupported charset"),
};
const PRISMA_ERRORS = {
  P2002: new HttpError(409, "ALREADY_EXISTS", "This value is already in use"),
  P2003: new HttpError(409, "IN_USE", "This item is linked to other records"),
  P2025: notFound(),
};
const UNAVAILABLE = new HttpError(503, "SERVICE_UNAVAILABLE", "The service is temporarily unavailable. Try again in a moment.");
const INTERNAL = new HttpError(500, "INTERNAL_ERROR", "Something went wrong");

/**
 * Requests the site never sends by itself. Wrong passwords, invalid form values, expired
 * sessions and missing records are ordinary use and are not in this list.
 */
const SUSPICIOUS = {
  FORBIDDEN: "ACCESS_DENIED",
  BAD_ORIGIN: "SUSPICIOUS_REQUEST",
  BAD_CONTENT_TYPE: "SUSPICIOUS_REQUEST",
  INVALID_JSON: "SUSPICIOUS_REQUEST",
  BODY_TOO_LARGE: "SUSPICIOUS_REQUEST",
  UNKNOWN_ENDPOINT: "SUSPICIOUS_REQUEST",
};

export function apiNotFound() {
  throw new HttpError(404, "UNKNOWN_ENDPOINT", "Unknown endpoint");
}

function toHttpError(err) {
  if (err instanceof HttpError) return err;
  const known = BODY_ERRORS[err.type] ?? PRISMA_ERRORS[err.code];
  if (known) return known;
  if (err instanceof URIError) return new HttpError(400, "INVALID_URL", "The address is not valid");
  return isConnectionError(err) || isQueryTimeout(err) ? UNAVAILABLE : INTERNAL;
}

export const createErrorHandler = (protection) => async (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const { status, code, message, details } = toHttpError(err);
  if (status >= 500 && !(err instanceof HttpError)) {
    logger.error("request.failed", {
      method: req.method,
      path: `${req.baseUrl}${req.path}`,
      code: err.code ?? err.name,
      ...(!env.isProduction && { stack: err.stack }),
    });
  }
  res.set("Cache-Control", "no-store");
  if (status === 503) res.set("Retry-After", RETRY_AFTER_SECONDS);
  if (SUSPICIOUS[code]) {
    await protection.reportSuspicious(req, SUSPICIOUS[code], code).catch((error) => logger.error("security.report_failed", { code: error.code }));
  }
  res.status(status).json({ success: false, error: { code, message, ...(details && { details }) } });
};
