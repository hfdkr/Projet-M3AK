import { defineConfig } from "prisma/config";

// `prisma` does not read .env on its own; the variable may also come from the shell or the host.
try {
  process.loadEnvFile(new URL(".env", import.meta.url));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "node prisma/seed.js" },
  // `generate` and `validate` must work without a database (CI, image builds).
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
