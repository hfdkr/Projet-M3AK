import { createHash } from "node:crypto";
import { HttpError } from "../../utils/errors.js";
import { logger } from "../../utils/logger.js";
import { blockIp, listActiveBlocks } from "./blocks.service.js";
import { clientIp } from "./client-ip.js";
import { createCounters } from "./counters.js";
import { recordEvent } from "./events.service.js";
import { RULES } from "./rules.js";

const BLOCK_REFRESH_MS = 5_000;

const tooMany = (res, expiresAt) => {
  res.set("Retry-After", String(Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000))));
  return new HttpError(429, "RATE_LIMITED", "Too many requests. Try again later.");
};

/** Counter keys never hold an email address in clear. */
const accountKey = (req) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase().slice(0, 254);
  return createHash("sha256").update(email).digest("base64url").slice(0, 22);
};

/** One instance per app: holds the block list and the local counters. */
export function createProtection() {
  const counters = createCounters();
  let blocks = new Map();
  let refreshedAt = 0;
  let refreshing = null;

  /** PostgreSQL is the source of truth; every instance re-reads it at most every five seconds. */
  async function refreshBlocks() {
    try {
      const rows = await listActiveBlocks();
      blocks = new Map(rows.map((row) => [row.ipAddress, row.expiresAt]));
    } catch (error) {
      // Keep the last known list rather than letting everyone in.
      logger.error("block_list.refresh_failed", { code: error.code ?? error.name });
    } finally {
      refreshedAt = Date.now();
      refreshing = null;
    }
  }

  async function rejectBlocked(req, res, next) {
    if (Date.now() - refreshedAt >= BLOCK_REFRESH_MS) {
      refreshing ??= refreshBlocks();
      if (refreshedAt === 0) await refreshing;
    }
    const expiresAt = blocks.get(clientIp(req));
    if (expiresAt > new Date()) throw tooMany(res, expiresAt);
    next();
  }

  /** Counts a hit. Returns null under the limit, or the time at which the caller may retry. */
  async function countHit(req, ruleName, key) {
    const rule = RULES[ruleName];
    const { count, expiresAt } = await counters.hit(key, rule);
    if (count <= rule.limit) return null;
    if (rule.blocksIp) {
      const ip = clientIp(req);
      const block = await blockIp(ip, { reason: ruleName, requestCount: count });
      const isNew = !(blocks.get(ip) > new Date());
      blocks.set(ip, block.expiresAt);
      await counters.reset([key]);
      if (isNew) await recordEvent(req, "IP_BLOCKED", ruleName);
      return block.expiresAt;
    }
    if (count === rule.limit + 1) await recordEvent(req, "RATE_LIMITED", ruleName);
    return expiresAt;
  }

  const limitBy = (ruleName, identify) => async (req, res, next) => {
    const retryAt = await countHit(req, ruleName, `${ruleName}:${identify(req)}`);
    if (retryAt) throw tooMany(res, retryAt);
    next();
  };

  const loginAccountKey = (req) => `loginAccount:${accountKey(req)}:${clientIp(req)}`;

  return {
    rejectBlocked,
    byIp: (ruleName) => limitBy(ruleName, clientIp),
    byUser: (ruleName) => limitBy(ruleName, (req) => req.user.id),
    /** Slows guessing for one account from one address. The owner, elsewhere, is not affected. */
    login: async (req, res, next) => {
      const retryAt = (await countHit(req, "loginIp", `loginIp:${clientIp(req)}`)) ?? (await countHit(req, "loginAccount", loginAccountKey(req)));
      if (retryAt) throw tooMany(res, retryAt);
      next();
    },
    clearLogin: (req) => counters.reset([loginAccountKey(req)]),
    /** Called by the error handler for requests the site itself never sends. */
    reportSuspicious: async (req, type, detail) => {
      await recordEvent(req, type, detail);
      await countHit(req, "suspicious", `suspicious:${clientIp(req)}`);
    },
    forgetBlock: (ipAddress) => blocks.delete(ipAddress),
  };
}
