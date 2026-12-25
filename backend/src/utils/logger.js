import env from "../config/env.js";

/**
 * One JSON object per line. Callers pass named, harmless fields: never a request body,
 * header, email, token or assistant message.
 */
const write = (level, stream) => (event, fields = {}) => {
  if (env.isTest) return;
  stream.write(`${JSON.stringify({ time: new Date().toISOString(), level, event, ...fields })}\n`);
};

export const logger = {
  info: write("info", process.stdout),
  warn: write("warn", process.stderr),
  error: write("error", process.stderr),
};
