import { z } from "zod";

const positive = (fallback) => z.coerce.number().int().min(1).default(fallback);

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(0).max(65535).default(3000),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "must be a postgresql:// URL"),
    APP_ORIGIN: z.url().optional(),
    SITE_DIR: z.string().min(1).optional(),
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
    DB_POOL_MAX: positive(10),
    DB_CONNECT_TIMEOUT_MS: positive(5_000),
    DB_QUERY_TIMEOUT_MS: positive(10_000),
    RATE_WINDOW_MINUTES: positive(15),
    RATE_LIMIT_API: positive(3_000),
    RATE_LIMIT_REGISTER: positive(10),
    RATE_LIMIT_ASSISTANT: positive(40),
    RATE_LIMIT_SUSPICIOUS: positive(10),
    RATE_LIMIT_SEARCH: positive(300),
    RATE_LIMIT_ADMIN: positive(1_000),
    RATE_LIMIT_VIEWS: positive(300),
    RATE_LIMIT_CONTACT: positive(5),
    RATE_LIMIT_LOGIN_ACCOUNT: positive(8),
    RATE_LIMIT_LOGIN_IP: positive(100),
    RATE_LIMIT_USER_WRITES: positive(20),
    IP_BLOCK_MINUTES: positive(15),
    IP_BLOCK_MAX_MINUTES: positive(1_440),
    ANTHROPIC_API_KEY: z.string().optional(),
    ASSISTANT_MODEL: z.string().min(1).default("claude-haiku-5-5"),
  })
  .refine((env) => env.NODE_ENV !== "production" || env.APP_ORIGIN?.startsWith("https://"), {
    path: ["APP_ORIGIN"],
    message: "must be an https:// origin in production",
  });

// Render gives a service its own public address; APP_ORIGIN replaces it once there is a custom domain.
const parsed = schema.safeParse({ ...process.env, APP_ORIGIN: process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL });
if (!parsed.success) {
  // Names and reasons only: values may be secrets.
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Invalid environment. See backend/.env.example.\n${problems.join("\n")}`);
}

const env = parsed.data;

export default Object.freeze({
  ...env,
  APP_ORIGIN: env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : `http://localhost:${env.PORT}`,
  isProduction: env.NODE_ENV === "production",
  isTest: env.NODE_ENV === "test",
});
