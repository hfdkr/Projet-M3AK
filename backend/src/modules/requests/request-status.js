/** Which status an administrator may move a request to. Final states have no way out. */
export const ADMIN_TRANSITIONS = Object.freeze({
  SUBMITTED: ["IN_REVIEW", "ACTION_REQUIRED", "REJECTED"],
  IN_REVIEW: ["ACTION_REQUIRED", "APPROVED", "REJECTED"],
  ACTION_REQUIRED: ["IN_REVIEW", "REJECTED"],
  APPROVED: ["COMPLETED"],
  REJECTED: [],
  COMPLETED: [],
  CANCELLED: [],
});

/** A citizen may withdraw a request until a decision is taken. */
export const CITIZEN_CANCELLABLE = Object.freeze(["SUBMITTED", "IN_REVIEW", "ACTION_REQUIRED"]);
export const OPEN_STATUSES = Object.freeze(["SUBMITTED", "IN_REVIEW", "ACTION_REQUIRED", "APPROVED"]);
export const STATUSES = Object.freeze(Object.keys(ADMIN_TRANSITIONS));
/** The citizen must be told why. */
export const NOTE_REQUIRED = Object.freeze(["ACTION_REQUIRED", "REJECTED"]);
