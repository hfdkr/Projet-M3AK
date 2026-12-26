import { randomInt } from "node:crypto";

// No 0/O or 1/I: references get read aloud and copied by hand.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const LENGTH = 8;

export const createReference = (prefix) =>
  `${prefix}-${Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
