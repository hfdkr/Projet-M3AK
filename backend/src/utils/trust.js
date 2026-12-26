import { badRequest } from "./errors.js";

export const TRUST_LEVELS = Object.freeze(["VERIFIED", "GENERAL", "PENDING"]);

/** "Verified" is a promise to the reader. The database has the same rule. */
export function requireProof({ trust, verifiedAt, sources }) {
  if (trust === "VERIFIED" && (!verifiedAt || !sources?.length)) {
    throw badRequest("PROOF_REQUIRED", "Verified content needs a source and a verification date");
  }
}
