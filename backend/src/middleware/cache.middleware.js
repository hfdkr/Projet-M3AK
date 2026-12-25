/** Nothing from the API is cached unless a route says otherwise. */
export function privateByDefault(req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
}

/** For the catalogue only: the same answer for every visitor, so a shared cache may keep it. */
export function publicCache(req, res, next) {
  res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=300");
  next();
}
