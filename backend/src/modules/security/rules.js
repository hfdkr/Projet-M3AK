import env from "../../config/env.js";

const HOUR_MS = 3_600_000;
const windowMs = env.RATE_WINDOW_MINUTES * 60_000;

/**
 * `blocksIp`: exceeding the limit blocks the address for the whole API. Reserved for
 * traffic that no person produces by using the site.
 * Without it the single action answers 429 until the window ends. Login is in that group:
 * wrong passwords must never block an address.
 * `batch`: hits kept in memory before they are added to the shared counter.
 */
export const RULES = Object.freeze({
  api: { limit: env.RATE_LIMIT_API, windowMs, blocksIp: true, batch: 25 },
  register: { limit: env.RATE_LIMIT_REGISTER, windowMs, blocksIp: true },
  assistant: { limit: env.RATE_LIMIT_ASSISTANT, windowMs, blocksIp: true },
  suspicious: { limit: env.RATE_LIMIT_SUSPICIOUS, windowMs, blocksIp: true },
  search: { limit: env.RATE_LIMIT_SEARCH, windowMs, batch: 5 },
  view: { limit: env.RATE_LIMIT_VIEWS, windowMs, batch: 5 },
  contact: { limit: env.RATE_LIMIT_CONTACT, windowMs: HOUR_MS },
  admin: { limit: env.RATE_LIMIT_ADMIN, windowMs, batch: 10 },
  loginAccount: { limit: env.RATE_LIMIT_LOGIN_ACCOUNT, windowMs },
  loginIp: { limit: env.RATE_LIMIT_LOGIN_IP, windowMs },
  changePassword: { limit: env.RATE_LIMIT_LOGIN_ACCOUNT, windowMs },
  createRequest: { limit: env.RATE_LIMIT_USER_WRITES, windowMs: HOUR_MS },
});
