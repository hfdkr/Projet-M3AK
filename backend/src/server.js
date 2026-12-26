import { createApp } from "./app.js";
import prisma from "./config/database.js";
import env from "./config/env.js";
import { deleteExpiredSessions } from "./modules/auth/session.service.js";
import { cleanUpSecurityData } from "./modules/security/blocks.service.js";
import { logger } from "./utils/logger.js";

const HOUR_MS = 3_600_000;
const SHUTDOWN_LIMIT_MS = 10_000;
// Longer than a load balancer keeps an idle connection, or it can reuse one that was just closed here (error 502).
const KEEP_ALIVE_MS = 120_000;

const cleanUp = () =>
  Promise.all([deleteExpiredSessions(), cleanUpSecurityData()]).catch((error) => logger.error("cleanup.failed", { code: error.code ?? error.name }));

const server = createApp().listen(env.PORT, (error) => {
  if (error) throw error;
  logger.info("server.ready", { url: env.APP_ORIGIN, assistant: env.ANTHROPIC_API_KEY ? env.ASSISTANT_MODEL : "built-in answers" });
  cleanUp();
});
server.keepAliveTimeout = KEEP_ALIVE_MS;
server.headersTimeout = KEEP_ALIVE_MS + 5_000;
const timer = setInterval(cleanUp, HOUR_MS);

function shutDown() {
  clearInterval(timer);
  setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}
process.on("SIGTERM", shutDown);
process.on("SIGINT", shutDown);
