/** Lower-case, without Latin accents or Arabic vowel marks, punctuation collapsed to spaces. */
export const normalizeSearch = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const MIN_WORD = 3;

/** Words to look for. The Arabic article goes ("البطاقة" finds "بطاقة"), and so do scraps such as "d'" when better words remain. */
export function searchWords(value) {
  const words = normalizeSearch(value).split(" ").filter(Boolean).map((word) => word.replace(/^ال(?=.{3})/u, ""));
  const useful = words.filter((word) => word.length >= MIN_WORD);
  return useful.length > 0 ? useful : words;
}
