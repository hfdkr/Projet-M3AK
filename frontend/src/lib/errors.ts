import { useI18n } from "@/i18n/i18n";
import { ApiError } from "./api";

/** Server error codes, in the citizen's language. */
export function useErrorText() {
  const { t } = useI18n();
  return (error: unknown) => (error instanceof ApiError && t.errors.codes[error.code]) || t.errors.generic;
}

/** Which message to show under which field, from a 400 answer. */
export function useFieldErrors(error: unknown) {
  const { t } = useI18n();
  return (name: string) => {
    if (!(error instanceof ApiError)) return undefined;
    const isInvalid = error.details.some(({ field }) => field === name || field.startsWith(`${name}.`));
    return isInvalid ? (t.errors.fields[name] ?? t.errors.field) : undefined;
  };
}
