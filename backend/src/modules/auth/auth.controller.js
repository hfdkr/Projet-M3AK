import { toPublicUser } from "../users/users.service.js";
import { recordEvent } from "../security/events.service.js";
import * as authService from "./auth.service.js";
import { clearSessionCookie, readSessionToken, setSessionCookie } from "./session.cookie.js";
import { deleteSession } from "./session.service.js";

async function dropCurrentSession(req) {
  const token = readSessionToken(req);
  if (token) await deleteSession(token);
}

export async function register(req, res) {
  const { user, token } = await authService.register(req.valid.body);
  await dropCurrentSession(req);
  setSessionCookie(res, token);
  res.status(201).json({ success: true, data: { user } });
}

export const login = (protection) => async (req, res) => {
  const { user, token } = await authService.login(req.valid.body).catch(async (error) => {
    if (error.code === "INVALID_CREDENTIALS") await recordEvent(req, "LOGIN_FAILED");
    throw error;
  });
  await protection.clearLogin(req);
  await dropCurrentSession(req);
  setSessionCookie(res, token);
  res.json({ success: true, data: { user } });
};

export async function logout(req, res) {
  await dropCurrentSession(req);
  clearSessionCookie(res);
  res.status(204).end();
}

/** Answers visitors with `user: null` rather than 401: the public pages ask this on every load. */
export function me(req, res) {
  res.json({ success: true, data: { user: req.user ? toPublicUser(req.user) : null } });
}

export async function changePassword(req, res) {
  const token = await authService.changePassword(req.user.id, req.valid.body);
  setSessionCookie(res, token);
  res.status(204).end();
}
