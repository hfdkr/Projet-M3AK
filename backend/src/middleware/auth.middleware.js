import { findSessionUser } from "../modules/auth/session.service.js";
import { readSessionToken } from "../modules/auth/session.cookie.js";
import { unauthorized } from "../utils/errors.js";

/** Resolves the session cookie to `req.user`, or null for a visitor. */
export async function loadUser(req, res, next) {
  const token = readSessionToken(req);
  req.user = token ? await findSessionUser(token) : null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) throw unauthorized();
  next();
}
