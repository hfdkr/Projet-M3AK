import { forbidden } from "../utils/errors.js";

/** Use after requireAuth. The role comes from the database, never from the client. */
export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) throw forbidden();
  next();
};
