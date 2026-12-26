/** Addresses of the 1.x static site, kept working for bookmarks. */
const catalogue = (category) => `/services?category=${category}`;

const REDIRECTS = {
  "/index.html": "/",
  "/pages/auth/login.html": "/login",
  "/pages/auth/signup.html": "/signup",
  "/pages/auth/forgot-password.html": "/forgot-password",
  "/pages/auth/reset-password.html": "/forgot-password",
  "/pages/auth/onboarding.html": "/welcome",
  "/pages/auth/region-restricted.html": "/",
  "/pages/admin-pages/compte.html": "/profile",
  "/pages/app/home.html": "/services",
  "/pages/app/overview.html": "/dashboard",
  "/pages/app/assistant.html": "/assistant",
  "/pages/app/coming-soon.html": "/services",
  "/pages/app/education.html": catalogue("education"),
  "/pages/app/emergence.html": "/emergency",
  "/pages/app/finance.html": catalogue("taxes-payments"),
  "/pages/app/health.html": catalogue("health"),
  "/pages/app/housing.html": catalogue("housing"),
  "/pages/app/interior.html": catalogue("identity-travel"),
  "/pages/app/jobs.html": catalogue("employment"),
  "/pages/app/payments.html": catalogue("bills-payments"),
  "/pages/app/registry.html": catalogue("civil-registry"),
  "/pages/app/support.html": "/help",
  "/pages/app/transport.html": "/transport",
};

export function legacyRedirects(req, res, next) {
  if (!Object.hasOwn(REDIRECTS, req.path)) return next();
  res.redirect(301, REDIRECTS[req.path]);
}
