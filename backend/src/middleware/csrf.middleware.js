import env from "../config/env.js";
import { forbidden } from "../utils/errors.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Second line of defence behind SameSite=Lax cookies. Browsers always send Origin on
 * cross-site writes, and page scripts cannot forge it. Requests with a body must also be
 * JSON, which HTML forms cannot send.
 */
export function csrfGuard(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  if (req.get("origin") !== env.APP_ORIGIN) throw forbidden("BAD_ORIGIN", "Cross-site request refused");
  const hasBody = Number(req.get("content-length") ?? 0) > 0 || req.get("transfer-encoding");
  if (hasBody && !req.is("application/json")) throw forbidden("BAD_CONTENT_TYPE", "Send JSON");
  next();
}
