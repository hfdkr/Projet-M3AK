import { badRequest } from "../utils/errors.js";

/**
 * Parses body, query and params with Zod and exposes the result on `req.valid`.
 * Controllers read only `req.valid`, so unknown fields (role, userId…) never reach them.
 */
export const validate = (schemas) => (req, res, next) => {
  const valid = {};
  for (const [source, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
      throw badRequest("VALIDATION_ERROR", "Some fields are not valid", details);
    }
    valid[source] = result.data;
  }
  req.valid = valid;
  next();
};
