/** Lower-case, without Latin accents or Arabic vowel marks, punctuation collapsed to spaces. */
export const normalizeSearch = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
