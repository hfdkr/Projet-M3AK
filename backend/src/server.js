import { createApp } from "./app.js";
import prisma from "./config/database.js";
import env from "./config/env.js";
import { deleteExpiredSessions } from "./modules/auth/session.service.js";
import { cleanUpSecurityData } from "./modules/security/blocks.service.js";
import { logger } from "./utils/logger.js";

const HOUR_MS = 3_600_000;
const SHUTDOWN_LIMIT_MS = 10_000;

const cleanUp = () =>
  Promise.all([deleteExpiredSessions(), cleanUpSecurityData()]).catch((error) => logger.error("cleanup.failed", { code: error.code ?? error.name }));

const server = createApp().listen(env.PORT, (error) => {
  if (error) throw error;
  logger.info("server.ready", { url: env.APP_ORIGIN, assistant: env.ANTHROPIC_API_KEY ? env.ASSISTANT_MODEL : "built-in answers" });
  cleanUp();
});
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
