import { hash, verify } from "@node-rs/argon2";

// OWASP minimum for Argon2id: 19 MiB, 2 iterations, 1 lane. Argon2id is the library default.
const OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password) => hash(password, OPTIONS);

const decoyHash = hashPassword("no account uses this password");

/** Always does one verification, so response time does not reveal which emails exist. */
export async function verifyPassword(passwordHash, password) {
  const matches = await verify(passwordHash ?? (await decoyHash), password);
  return Boolean(passwordHash) && matches;
}
