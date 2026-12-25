import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import prisma from "./config/database.js";
import env from "./config/env.js";
import { loadUser } from "./middleware/auth.middleware.js";
import { privateByDefault } from "./middleware/cache.middleware.js";
import { csrfGuard } from "./middleware/csrf.middleware.js";
import { apiNotFound, createErrorHandler } from "./middleware/error.middleware.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import assistantRoutes from "./modules/assistant/assistant.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import categoryRoutes from "./modules/categories/categories.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import requestRoutes from "./modules/requests/requests.routes.js";
import { createProtection } from "./modules/security/protection.middleware.js";
import serviceRoutes from "./modules/services/services.routes.js";
import userRoutes from "./modules/users/users.routes.js";
import { legacyRedirects } from "./utils/legacy-redirects.js";

const SITE = fileURLToPath(new URL("../../frontend/dist", import.meta.url));
const DAY_MS = 86_400_000;
const YEAR_MS = 365 * DAY_MS;

const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameSrc: ["https://www.google.com", "https://maps.google.com"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      ...(env.isProduction && { upgradeInsecureRequests: [] }),
    },
  },
  strictTransportSecurity: env.isProduction && { maxAge: YEAR_MS / 1000, includeSubDomains: true },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
});

function createApi(protection) {
  const api = express.Router();
  api.use(privateByDefault);
  api.get("/health", async (req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, data: { status: "ok" } });
  });
  // Order matters: refuse blocked addresses before spending anything on the request.
  api.use(protection.rejectBlocked, protection.byIp("api"), csrfGuard, express.json({ limit: "50kb" }), loadUser);
  api.use("/auth", authRoutes(protection));
  api.use("/users", userRoutes);
  api.use("/categories", categoryRoutes);
  api.use("/services", serviceRoutes(protection));
  api.use("/requests", requestRoutes(protection));
  api.use("/dashboard", dashboardRoutes);
  api.use("/assistant", assistantRoutes(protection));
  api.use("/admin", adminRoutes(protection));
  api.use(apiNotFound);
  return api;
}

export function createApp() {
  const protection = createProtection();
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY);
  app.use(securityHeaders);
  app.use("/api/v1", createApi(protection));
  app.use("/api", apiNotFound);
  app.use(legacyRedirects);
  // Files under /assets carry a content hash in their name.
  app.use("/assets", express.static(path.join(SITE, "assets"), { immutable: true, maxAge: YEAR_MS }));
  app.use(express.static(SITE, { index: false, maxAge: DAY_MS }));
  // Every other address is a page of the single-page app, which has its own "not found" screen.
  app.get(/^\/(?!.*\.[a-z0-9]+$)/, (req, res) => res.set("Cache-Control", "no-cache").sendFile(path.join(SITE, "index.html")));
  app.use((req, res) => res.status(404).type("text").send("Not found"));
  app.use(createErrorHandler(protection));
  return app;
}
