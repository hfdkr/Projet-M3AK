/**
 * Lifts an IP block from the server, for an administrator whose own network is blocked:
 *   npm run ip:unblock -- 203.0.113.7
 * Running instances notice within five seconds.
 */
import prisma from "../src/config/database.js";
import { releaseBlock } from "../src/modules/security/blocks.service.js";

try {
  const ipAddress = process.argv[2];
  if (!ipAddress) throw new Error("Usage: npm run ip:unblock -- <address as shown in blocked_ips>");
  await releaseBlock({ ipAddress });
  console.log(`Released: ${ipAddress}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
