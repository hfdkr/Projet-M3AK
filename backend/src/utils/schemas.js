import { z } from "zod";

const hasControlCharacters = (value) => /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value); // eslint-disable-line no-control-regex

/** Trimmed text. Control characters are refused (PostgreSQL rejects NUL outright). */
export const text = (min, max) =>
  z.string().trim().min(min).max(max).refine((value) => !hasControlCharacters(value), "contains invalid characters");

export const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const phone = z
  .string()
  .transform((value) => value.replace(/[\s().-]/g, ""))
  .pipe(z.string().regex(/^(?:\+212|0)[5-7]\d{8}$/, "must be a Moroccan phone number"));
/** Length matters more than composition rules (OWASP ASVS). The cap bounds hashing cost. */
export const newPassword = z.string().min(10).max(128);
export const slug = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const localizedText = (max) => z.strictObject({ en: text(1, max), fr: text(1, max), ar: text(1, max) });
const list = z.array(text(1, 300)).max(12);
export const localizedList = z.strictObject({ en: list, fr: list, ar: list });

export const idParams = z.object({ id: z.uuid() });
export const pagination = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};
