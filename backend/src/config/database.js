import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { isConnectionError } from "../utils/database-errors.js";
import { logger } from "../utils/logger.js";
import env from "./env.js";

const RETRY_DELAY_MS = 150;
const READS = new Set(["findUnique", "findUniqueOrThrow", "findFirst", "findMany", "count", "groupBy"]);

const adapter = new PrismaPg(
  {
    connectionString: env.DATABASE_URL,
    max: env.DB_POOL_MAX,
    connectionTimeoutMillis: env.DB_CONNECT_TIMEOUT_MS,
    idleTimeoutMillis: 30_000,
    statement_timeout: env.DB_QUERY_TIMEOUT_MS,
    idle_in_transaction_session_timeout: env.DB_QUERY_TIMEOUT_MS,
  },
  // An idle connection dropped by the server must not crash the process: the pool opens a new one.
  { onPoolError: (error) => logger.error("database.pool_error", { code: error.code ?? error.name }) },
);

/**
 * One retry, for reads only, when the connection itself failed. A write is never retried:
 * it may have been committed just before the connection dropped.
 */
const prisma = new PrismaClient({ adapter }).$extends({
  query: {
    async $allOperations({ model, operation, args, query }) {
      try {
        return await query(args);
      } catch (error) {
        if (!model || !READS.has(operation) || !isConnectionError(error)) throw error;
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        return query(args);
      }
    },
  },
});

export default prisma;
