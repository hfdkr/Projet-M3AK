import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import prisma from "./config/database.js";
import env from "./config/env.js";
import { assets } from "./middleware/assets.middleware.js";
import { loadUser } from "./middleware/auth.middleware.js";
import { privateByDefault } from "./middleware/cache.middleware.js";
import { csrfGuard } from "./middleware/csrf.middleware.js";
import { apiNotFound, createErrorHandler } from "./middleware/error.middleware.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import articleRoutes from "./modules/articles/articles.routes.js";
import assistantRoutes from "./modules/assistant/assistant.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import categoryRoutes from "./modules/categories/categories.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import messageRoutes from "./modules/messages/messages.routes.js";
import notificationRoutes from "./modules/notifications/notifications.routes.js";
import requestRoutes from "./modules/requests/requests.routes.js";
import savedRoutes from "./modules/saved/saved.routes.js";
import { createProtection } from "./modules/security/protection.middleware.js";
import serviceRoutes from "./modules/services/services.routes.js";
import userRoutes from "./modules/users/users.routes.js";
import { legacyRedirects } from "./utils/legacy-redirects.js";

const SITE = env.SITE_DIR ?? fileURLToPath(new URL("../../frontend/dist", import.meta.url));
const DAY_MS = 86_400_000;
// The "nearby" page, and only that page, talks to OpenStreetMap.
const MAP_TILES = "https://tile.openstreetmap.org";
const MAP_PLACES = "https://overpass-api.de";

const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:", MAP_TILES],
      fontSrc: ["'self'"],
      connectSrc: ["'self'", MAP_PLACES],
      frameSrc: ["https://www.google.com", "https://maps.google.com"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      ...(env.isProduction && { upgradeInsecureRequests: [] }),
    },
  },
  strictTransportSecurity: env.isProduction && { maxAge: (365 * DAY_MS) / 1000, includeSubDomains: true },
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
  api.use("/articles", articleRoutes);
  api.use("/saved", savedRoutes);
  api.use("/notifications", notificationRoutes);
  api.use("/messages", messageRoutes(protection));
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
  app.use("/assets", assets(path.join(SITE, "assets")));
  app.use(express.static(SITE, { index: false, maxAge: DAY_MS }));
  // Every other address is a page of the single-page app, which has its own "not found" screen.
  app.get(/^\/(?!.*\.[a-z0-9]+$)/, (req, res) => res.set("Cache-Control", "no-cache").sendFile(path.join(SITE, "index.html")));
  app.use((req, res) => res.status(404).type("text").send("Not found"));
  app.use(createErrorHandler(protection));
  return app;
}
