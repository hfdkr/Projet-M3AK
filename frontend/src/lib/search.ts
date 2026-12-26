/** The same rules as backend/src/utils/search.js, for suggestions that appear while typing. */
export const normalizeSearch = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const MIN_WORD = 3;
export function searchWords(value: string) {
  const words = normalizeSearch(value).split(" ").filter(Boolean).map((word) => word.replace(/^ال(?=.{3})/u, ""));
  const useful = words.filter((word) => word.length >= MIN_WORD);
  return useful.length > 0 ? useful : words;
}
