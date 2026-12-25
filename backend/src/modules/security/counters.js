import prisma from "../../config/database.js";
import { logger } from "../../utils/logger.js";

const SYNC_INTERVAL_MS = 2_000;
const MAX_LOCAL_KEYS = 50_000;

/** Adds to the shared counter in one atomic statement, starting a new window when the old one ended. */
async function addShared(key, amount, windowMs) {
  const expiresAt = new Date(Date.now() + windowMs);
  const [row] = await prisma.$queryRaw`
    INSERT INTO rate_counters AS c (key, count, expires_at)
    VALUES (${key}, ${amount}, ${expiresAt})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN c.expires_at <= now() THEN EXCLUDED.count ELSE c.count + EXCLUDED.count END,
      expires_at = CASE WHEN c.expires_at <= now() THEN EXCLUDED.expires_at ELSE c.expires_at END
    RETURNING count, expires_at AS "expiresAt"`;
  return { count: Number(row.count), expiresAt: new Date(row.expiresAt) };
}

/**
 * High-volume rules count in memory and add to PostgreSQL every `batch` hits or every two
 * seconds, so ordinary traffic does not cost one query per request. With N instances a limit
 * can be overshot by about N x batch requests before every instance knows the total.
 */
export function createCounters() {
  const local = new Map();

  function entryFor(key, windowMs) {
    const existing = local.get(key);
    if (existing && existing.expiresAt > Date.now()) return existing;
    if (local.size >= MAX_LOCAL_KEYS) local.delete(local.keys().next().value);
    const entry = { shared: 0, pending: 0, syncedAt: Date.now(), expiresAt: Date.now() + windowMs };
    local.set(key, entry);
    return entry;
  }

  async function sync(key, entry, windowMs) {
    const amount = entry.pending;
    entry.pending = 0;
    entry.syncedAt = Date.now();
    try {
      const { count, expiresAt } = await addShared(key, amount, windowMs);
      entry.shared = count;
      entry.expiresAt = expiresAt.getTime();
    } catch (error) {
      entry.pending += amount;
      logger.warn("rate_counter.sync_failed", { code: error.code ?? error.name });
    }
  }

  return {
    /** Counts one hit and returns the total for the current window. */
    async hit(key, { windowMs, batch = 1 }) {
      if (batch === 1) return addShared(key, 1, windowMs);
      const entry = entryFor(key, windowMs);
      entry.pending += 1;
      if (entry.pending >= batch || Date.now() - entry.syncedAt >= SYNC_INTERVAL_MS) await sync(key, entry, windowMs);
      return { count: entry.shared + entry.pending, expiresAt: new Date(entry.expiresAt) };
    },
    async reset(keys) {
      keys.forEach((key) => local.delete(key));
      await prisma.rateCounter.deleteMany({ where: { key: { in: keys } } });
    },
  };
}
