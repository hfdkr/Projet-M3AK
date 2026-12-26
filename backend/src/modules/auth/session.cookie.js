import env from "../../config/env.js";

export const SESSION_DAYS = 7;
// The __Host- prefix makes browsers insist on Secure, Path=/ and no Domain.
export const COOKIE_NAME = env.isProduction ? "__Host-m3ak_session" : "m3ak_session";

const baseOptions = { httpOnly: true, secure: env.isProduction, sameSite: "lax", path: "/" };

export function readSessionToken(req) {
  const pair = (req.headers.cookie ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  const token = pair?.slice(COOKIE_NAME.length + 1);
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

export const setSessionCookie = (res, token) =>
  res.cookie(COOKIE_NAME, token, { ...baseOptions, maxAge: SESSION_DAYS * 86_400_000 });

export const clearSessionCookie = (res) => res.clearCookie(COOKIE_NAME, baseOptions);
