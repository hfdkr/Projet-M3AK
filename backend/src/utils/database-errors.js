// Prisma: P1xxx connection, P2024 pool timeout, P2028 transaction could not start.
const PRISMA_CODES = new Set(["P1000", "P1001", "P1002", "P1003", "P1008", "P1017", "P2024", "P2028"]);
const NETWORK_CODES = new Set(["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EPIPE", "ENOTFOUND"]);
// PostgreSQL: 08 connection, 53 out of resources, 57P0x shutting down.
const SQLSTATE = /^(08...|53...|57P0.)$/;
const MESSAGES = /timeout exceeded when trying to connect|connection terminated|can't reach database/i;

const codesOf = (error) => [error?.code, error?.cause?.code, error?.cause?.originalCode, error?.meta?.driverAdapterError?.cause?.originalCode];

export const isConnectionError = (error) =>
  codesOf(error).some((code) => PRISMA_CODES.has(code) || NETWORK_CODES.has(code) || SQLSTATE.test(code ?? "")) ||
  MESSAGES.test(error?.message ?? "");

/** statement_timeout reached. */
export const isQueryTimeout = (error) => codesOf(error).includes("57014") || /statement timeout/i.test(error?.message ?? "");
